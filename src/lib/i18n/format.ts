// Numbers, money and dates in the language of the site. Numbers are written here and not with
// Intl: the server's and the browser's Intl can use different spaces, which breaks hydration,
// and amounts in base units (bigint) must never pass through a float.
import { formatUnitsExact } from "../exchange/units";
import { languageInfo, type Lang } from "./languages";

/** The signs inside a number. In one language each is the opposite of the other's: see amount.ts. */
export const SIGNS: Readonly<Record<Lang, { decimal: string; group: string }>> = {
  en: { decimal: ".", group: "," },
  pt: { decimal: ",", group: "." },
};

/** No line break inside an amount of money. */
const NBSP = "\u00a0";

/** A plain decimal ("-1234.5") as the language writes it, with at least `minDecimals` places. */
export function formatDecimal(plain: string, lang: Lang, minDecimals = 0): string {
  const { decimal, group } = SIGNS[lang];
  const sign = plain.startsWith("-") ? "-" : "";
  const [whole, fraction = ""] = plain.slice(sign.length).split(".");
  const places = fraction.padEnd(minDecimals, "0");
  return `${sign}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, group)}${places ? decimal + places : ""}`;
}

/** Rounded to a fixed number of places. For estimates and mock data, never for base units. */
export const formatNumber = (value: number, lang: Lang, decimals: number): string => formatDecimal(value.toFixed(decimals), lang);

export const formatPercent = (value: number, lang: Lang, decimals: number): string => `${formatNumber(value, lang, decimals)}%`;

/** An amount in base units, exact: nothing is rounded. */
export const formatUnits = (value: bigint, decimals: number, lang: Lang, minDecimals = 0): string =>
  formatDecimal(formatUnitsExact(value, decimals), lang, minDecimals);

export type MoneyCurrency = "USDT" | "BTC" | "USD" | "BRL" | "EUR";

const MONEY: Readonly<Record<MoneyCurrency, { before?: string; after?: string }>> = {
  USDT: { before: "US$", after: "USDT" },
  BTC: { after: "BTC" },
  USD: { before: "US$" },
  BRL: { before: "R$" },
  EUR: { before: "€" },
};

/** "1,234.50" → "US$ 1,234.50 USDT". The sign goes before the symbol. */
function withCurrency(text: string, { before, after }: { before?: string; after?: string }): string {
  const sign = text.startsWith("-") ? "-" : "";
  return sign + [before, text.slice(sign.length), after].filter(Boolean).join(NBSP);
}

/** EN "US$ 8.00 USDT", PT "US$ 8,00 USDT". */
export const formatMoney = (value: number, currency: MoneyCurrency, lang: Lang, decimals = 2): string =>
  withCurrency(formatNumber(value, lang, decimals), MONEY[currency]);

/** The same, exact, from base units. `symbol` is the one the token gives itself on-chain. */
export const formatUsdt = (value: bigint, decimals: number, lang: Lang, symbol?: string | null): string =>
  withCurrency(formatUnits(value, decimals, lang, 2), { before: "US$", after: symbol || "USDT" });

/** For dates that only the browser renders. The server would use its own time zone. */
export const formatDateTime = (at: string | number | Date, lang: Lang): string => new Date(at).toLocaleString(languageInfo(lang).locale);
export const formatTime = (at: string | number | Date, lang: Lang): string => new Date(at).toLocaleTimeString(languageInfo(lang).locale);

export const formatDate = (at: string | number | Date, lang: Lang): string =>
  new Date(at).toLocaleDateString(languageInfo(lang).locale, { day: "2-digit", month: "2-digit", year: "numeric" });

const MONTHS: Readonly<Record<Lang, readonly string[]>> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

/** "2026-08" → EN "Aug 26", PT "ago/26". */
export function formatMonth(month: string, lang: Lang): string {
  const [year, number] = month.split("-");
  return `${MONTHS[lang][Number(number) - 1]}${lang === "pt" ? "/" : " "}${year.slice(2)}`;
}
