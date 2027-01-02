import { describe, expect, it } from "vitest";
import { ambiguousReadings, amountText, parseAmount, translateAmount } from "@/lib/i18n/amount";
import { LANGUAGES, type Lang } from "@/lib/i18n/languages";

const read = (text: string, lang: Lang) => {
  const amount = parseAmount(text, lang);
  return amount.ok ? amount.value : amount.problem;
};

describe("a typed amount", () => {
  it.each([
    // text, in English, in Portuguese
    ["1000", "1000", "1000"],
    ["1,000", "ambiguous", "ambiguous"],
    ["1.000", "ambiguous", "ambiguous"],
    ["999.999", "ambiguous", "ambiguous"],
    ["12,345", "ambiguous", "ambiguous"],
    ["12.5", "12.5", "other_language"],
    ["12,5", "other_language", "12.5"],
    ["1,234.56", "1234.56", "other_language"],
    ["1.234,56", "other_language", "1234.56"],
    ["1,000,000", "1000000", "other_language"],
    ["1.000.000", "other_language", "1000000"],
    ["1.0000", "1", "other_language"],
    ["1,0000", "other_language", "1"],
    ["0.125", "0.125", "other_language"],
    ["0,125", "other_language", "0.125"],
    ["1234.567", "1234.567", "other_language"],
    ["8.00", "8", "other_language"],
    [" 8 ", "8", "8"],
    ["007", "7", "7"],
    ["0", "0", "0"],
    ["", "empty", "empty"],
    ["12.", "invalid", "invalid"],
    [".5", "invalid", "invalid"],
    ["1 000", "invalid", "invalid"],
    ["1,00,000", "invalid", "invalid"],
    ["1,2,3", "invalid", "invalid"],
    ["1.2.3", "invalid", "invalid"],
    ["-5", "invalid", "invalid"],
    ["+5", "invalid", "invalid"],
    ["1e3", "invalid", "invalid"],
    ["0x10", "invalid", "invalid"],
    ["US$ 8", "invalid", "invalid"],
    ["٣", "invalid", "invalid"],
  ])("%j reads %s in English and %s in Portuguese", (text, en, pt) => {
    expect(read(text, "en")).toBe(en);
    expect(read(text, "pt")).toBe(pt);
  });

  it("is never read as two different amounts, whatever is typed", () => {
    const signs = ["", ".", ","];
    const parts = ["", "0", "1", "12", "000", "125", "999", "1000"];
    let accepted = 0;
    for (const a of parts) for (const x of signs) for (const b of parts) for (const y of signs) for (const c of parts) {
      const text = a + x + b + y + c;
      const [en, pt] = [parseAmount(text, "en"), parseAmount(text, "pt")];
      if (en.ok || pt.ok) accepted++;
      if (en.ok && pt.ok) expect(en.value, text).toBe(pt.value);
    }
    expect(accepted).toBeGreaterThan(100);
  });

  it("keeps its value through a change of language, and through the text a field gets", () => {
    for (const value of ["0", "0.5", "1.125", "12.345", "999.999", "0.125", "1000", "1234.567", "1000000.000001"]) {
      for (const { code: from } of LANGUAGES) {
        expect(read(amountText(value, from), from)).toBe(value);
        for (const { code: to } of LANGUAGES) expect(read(translateAmount(amountText(value, from), from, to), to)).toBe(value);
      }
    }
  });

  it("stays as typed through a change of language when it was refused", () => {
    for (const text of ["1,000", "1.000", "12.", "abc", ""]) expect(translateAmount(text, "en", "pt")).toBe(text);
  });

  it("offers both meanings of an ambiguous one, each accepted", () => {
    expect(ambiguousReadings("1,000", "en")).toEqual(["1", "1000"]);
    expect(ambiguousReadings("1.250", "en")).toEqual(["1.25", "1250"]);
    expect(ambiguousReadings("1.255", "pt")).toEqual(["1,2550", "1255"]);
    for (const { code } of LANGUAGES) for (const text of ambiguousReadings("12.345", code)) expect(parseAmount(text, code).ok).toBe(true);
  });
});
