// The two dictionaries against each other and against the glossary of docs/language.md.
// TypeScript already refuses a missing key; this is about what the keys say.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { pt } from "@/lib/i18n/pt";
import { englishIn } from "./english.mjs";

/** A text that takes parameters is read with these, so both sides of each choice in it are seen. */
const ARGUMENTS: readonly unknown[][] = [
  ["buy", "sell", "buy", "buy"],
  ["sell", "buy", "sell", "sell"],
  [1, 1, 1, 1],
  [2, 0, 2, 2],
  ["X", false, "X", "X"],
  ["unreadable", null, null, null],
];

/** Every text of a dictionary by its path. */
function texts(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return ARGUMENTS.map((args, i) => [`${path}(${i})`, String(value(...args))]);
  return Object.entries(value as object).flatMap(([key, child]) => texts(child, path ? `${path}.${key}` : key));
}
const english = new Map(texts(en));
const portuguese = new Map(texts(pt));
const pairs = [...english].map(([key, text]) => ({ key, en: text, pt: portuguese.get(key) ?? "" }));

describe("the dictionaries", () => {
  it("have the same keys, none empty", () => {
    expect([...portuguese.keys()].sort()).toEqual([...english.keys()].sort());
    expect(pairs.filter((p) => p.en.trim() === "" || p.pt.trim() === "").map((p) => p.key)).toEqual(["profile.personalData.genericDocument.placeholder"]);
    expect(pairs.length).toBeGreaterThan(700);
  });

  it("use every parameter in both languages, or in none", () => {
    const wrong: string[] = [];
    const compare = (a: unknown, b: unknown, path: string) => {
      if (typeof a === "function" && typeof b === "function") {
        const marks = ["⟦0⟧", "⟦1⟧", "⟦2⟧", "⟦3⟧"];
        const used = (fn: (...args: unknown[]) => unknown) => marks.filter((mark) => String(fn(...marks)).includes(mark)).join();
        if (used(a as never) !== used(b as never)) wrong.push(path);
      } else if (typeof a === "object" && a !== null) {
        for (const key of Object.keys(a)) compare(a[key as never], (b as object)[key as never], path ? `${path}.${key}` : key);
      }
    };
    compare(en, pt, "");
    // The order service and the wallet write their details in English. In Portuguese the text
    // of a known error says it all, so the detail is left out.
    expect(wrong).toEqual(["trade.errors.withDetail", "trade.errors.signedTx"]);
  });
});

describe("the Portuguese", () => {
  it("has no English sentence", () => {
    expect(pairs.filter((p) => englishIn(p.pt).length > 0).map((p) => `${p.key}: ${p.pt}`)).toEqual([]);
    // The check does see one.
    expect(pairs.filter((p) => englishIn(p.en).length > 0).length).toBeGreaterThan(300);
  });

  it("repeats an English text only where it is a name, a symbol or a word both use", () => {
    const same = new Set(pairs.filter((p) => !p.key.endsWith(")") && p.en === p.pt && /[a-z]{3}/i.test(p.en)).map((p) => p.en));
    expect([...same].filter((text) => !SAME_IN_BOTH.has(text))).toEqual([]);
  });

  it("calls each thing by the name the glossary gives it", () => {
    const wrong = pairs.flatMap(({ key, en: source, pt: text }) =>
      GLOSSARY.filter(([from, to]) => from.test(source) && !to.test(text)).map(([from]) => `${key} (${from.source}): ${text}`),
    );
    expect(wrong).toEqual([]);
  });

  it("never says what the glossary rules out", () => {
    expect(pairs.filter((p) => AVOID.test(p.pt)).map((p) => `${p.key}: ${p.pt}`)).toEqual([]);
  });
});

/** English term → what the Portuguese of the same text must say. */
const GLOSSARY: readonly [RegExp, RegExp][] = [
  [/self-custody/i, /autocustódia/i],
  [/order book/i, /livro/i],
  [/limit order/i, /ordem limitada/i],
  [/market order/i, /ordem a mercado/i],
  [/settle(d|ment|s)?\b/i, /liquid(a|ad|ar|e|ação|ações)|Settlement/i],
  [/\bmatch(ed|es|ing)?\b/i, /cruz(a|ad|ar|ará|amento)|não bate|corresponde|os mostrados acima/i],
  [/\blisting fee\b/i, /taxa de listagem/i],
  [/\btrading fee\b/i, /taxa de negociação/i],
  [/\bissuer/i, /emissor/i],
  [/\border service\b/i, /serviço de ordens/i],
  [/\border engine\b/i, /motor de ordens/i],
  [/\bportfolio\b/i, /portfólio/i],
  [/\bwallets?\b/i, /carteira|wallet/i],
  [/\bequity\b/i, /participaç(ão|ões) societária|patrimônio/i],
  [/^bids$|best bid/i, /ofertas? de compra/i],
  [/^asks$|best ask/i, /ofertas? de venda/i],
  [/\bexpir(y|es|ed)\b/i, /venc(e|er|eu|ida|imento)/i],
  [/\bvault\b/i, /cofre/i],
];

const AVOID =
  /dispositivo|carteira fria|ordem de mercado|ordem limite|livro de ordens|\bbook\b|casamento|custódia própria|contraparte central|\bbolsa\b|\bdeletar\b|\bsuporta\b|\bmarketplace\b|\bwallets\b|portifólio|\bmatching\b|\bmatch\b|\ballowance\b|\bspender\b/i;

const SAME_IN_BOTH = new Set([
  // Niara's products, and names of others.
  "Niara", "Nia-ORB", "Niara Wallet", "Exchange", "Wallet", "Register", "WalletConnect", "EVM", "Solana", "© 2026 Niara",
  // Market and blockchain words that Brazilian traders use as they are.
  "Taker", "taker", "maker", "Spread", "Iceberg", "GTC", "IOC", "Vol", "Nonce", "Chain ID", "Token (mUSDT)",
  "Commodities", "ETFs", "Stablecoins", "Global",
  // Documents, by the name each country gives them.
  "CPF", "CEP", "SSN / ITIN", "National Insurance Number", "NIF", "Steuer-ID", "Numéro fiscal", "DNI / NIE", "Codice Fiscale",
  "SIN", "Tax File Number (TFN)", "RFC", "CUIT", "RUT", "My Number", "NRIC / FIN", "Emirates ID", "BSN", "ZIP code",
  "XXXX000000XXX", "XXXXXX00X00X000X",
  // The names of the design tokens.
  "bg-surface", "bg-elevated",
]);

describe("the glossary", () => {
  it("is in docs/language.md, with the terms these tests ask for", () => {
    const doc = readFileSync(new URL("../../docs/language.md", import.meta.url), "utf8");
    for (const term of ["autocustódia", "livro de ofertas", "ordem limitada", "ordem a mercado", "liquidação", "cruzamento", "taxa de listagem", "taxa de negociação", "emissor", "serviço de ordens", "motor de ordens", "portfólio", "participação societária", "vencimento", "cofre do programa", "aparelho"]) {
      expect(doc, term).toContain(term);
    }
  });
});
