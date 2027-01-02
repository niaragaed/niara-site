// How a typed amount is read. English writes 1,234.56 and Portuguese 1.234,56, so the same
// text could mean two amounts a thousand times apart. The rules:
//
// 1. The decimal sign is the one of the language: "." in English, "," in Portuguese.
// 2. Digits in groups of three are accepted when nothing else can be meant: 1,234.56 and
//    1,000,000 in English, 1.234,56 and 1.000.000 in Portuguese.
// 3. "1,000" and "1.000" are refused in BOTH languages. Each is one thousand in one language
//    and one in the other, and a visitor may have the other habit. The same for any number of
//    1 to 3 digits, one sign and exactly 3 digits. Not "0.125": no thousand starts with 0.
// 4. The other language's form is refused, never guessed: "12,5" in English, "12.5" in
//    Portuguese.
//
// What is read is a plain decimal ("1234.56"), the only form the rest of the code sees.
import type { Dictionary } from "./en";
import { SIGNS } from "./format";
import { LANGUAGES, type Lang } from "./languages";

export type AmountProblem = "empty" | "invalid" | "ambiguous" | "other_language";
export type Amount = { ok: true; value: string } | { ok: false; problem: AmountProblem };

const PLAIN = /^(\d+)(?:\.(\d+))?$/;

/** 1 to 3 digits that do not start with 0, and 3 more: a thousand to half of the readers. */
const looksLikeThousands = (whole: string, fraction: string) => fraction.length === 3 && /^[1-9]\d{0,2}$/.test(whole);

const plain = (whole: string, fraction = "") => {
  const rest = fraction.replace(/0+$/, "");
  return (whole.replace(/^0+(?=\d)/, "") || "0") + (rest ? `.${rest}` : "");
};

/** The amount if the text is written as this language writes it, whether or not it is ambiguous. */
function readAs(text: string, lang: Lang): { whole: string; fraction?: string; groups: number } | null {
  const sign = SIGNS[lang];
  const [left, fraction, ...more] = text.split(sign.decimal);
  if (more.length > 0 || (fraction !== undefined && !/^\d+$/.test(fraction))) return null;
  if (/^\d+$/.test(left)) return { whole: left, fraction, groups: 0 };
  const groups = left.split(sign.group);
  if (!/^[1-9]\d{0,2}$/.test(groups[0]) || !groups.slice(1).every((group) => /^\d{3}$/.test(group))) return null;
  return { whole: groups.join(""), fraction, groups: groups.length - 1 };
}

export function parseAmount(typed: string, lang: Lang): Amount {
  const text = typed.trim();
  if (text === "") return { ok: false, problem: "empty" };
  const read = readAs(text, lang);
  if (!read) {
    const other = LANGUAGES.some(({ code }) => code !== lang && readAs(text, code) !== null);
    return { ok: false, problem: other ? "other_language" : "invalid" };
  }
  const oneGroup = read.groups === 1 && read.fraction === undefined;
  const threePlaces = read.groups === 0 && read.fraction !== undefined && looksLikeThousands(read.whole, read.fraction);
  if (oneGroup || threePlaces) return { ok: false, problem: "ambiguous" };
  return { ok: true, value: plain(read.whole, read.fraction) };
}

/**
 * A plain decimal as the text of a field: no groups, and never ambiguous ("1.125" gets one more
 * zero). `parseAmount` always reads it back as the same amount.
 */
export function amountText(value: string, lang: Lang): string {
  const match = PLAIN.exec(value);
  if (!match) return value;
  const [, whole, fraction = ""] = match;
  if (!fraction) return whole;
  return `${whole}${SIGNS[lang].decimal}${fraction}${looksLikeThousands(whole, fraction) ? "0" : ""}`;
}

/** The text after a change of language: the same amount. What was refused stays as it was typed. */
export function translateAmount(text: string, from: Lang, to: Lang): string {
  const amount = parseAmount(text, from);
  return amount.ok ? amountText(amount.value, to) : text;
}

/** The two amounts an ambiguous text can mean, each written so that it is accepted. */
export function ambiguousReadings(typed: string, lang: Lang): [string, string] {
  const [whole, fraction] = typed.trim().split(/[.,]/);
  return [amountText(plain(whole, fraction), lang), whole + fraction];
}

/**
 * What is wrong with a typed amount, in the language of the page. Null if it is fine, empty, or
 * stops at its sign ("12."): that one is still being typed.
 */
export function amountHint(typed: string, { common, lang }: Dictionary): string | null {
  const amount = parseAmount(typed, lang);
  if (amount.ok || amount.problem === "empty" || /^\s*\d+[.,]$/.test(typed)) return null;
  if (amount.problem === "ambiguous") return common.amount.ambiguous(typed.trim(), ...ambiguousReadings(typed, lang));
  return amount.problem === "other_language" ? common.amount.otherLanguage : common.amount.invalid;
}
