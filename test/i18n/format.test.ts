import { describe, expect, it } from "vitest";
import { formatDateTime, formatMoney, formatMonth, formatNumber, formatPercent, formatUnits, formatUsdt } from "@/lib/i18n/format";

// The space inside an amount of money does not break.
const spaces = (text: string) => text.replaceAll("\u00a0", " ");

describe("numbers, money and dates", () => {
  it("writes USDT the same way in both languages, with each one's signs", () => {
    expect(spaces(formatMoney(8, "USDT", "en"))).toBe("US$ 8.00 USDT");
    expect(spaces(formatMoney(8, "USDT", "pt"))).toBe("US$ 8,00 USDT");
    expect(spaces(formatUsdt(BigInt(8_000_000), 6, "en"))).toBe("US$ 8.00 USDT");
    expect(spaces(formatUsdt(BigInt(8_000_000), 6, "pt"))).toBe("US$ 8,00 USDT");
  });

  it("writes the other currencies", () => {
    const all = (lang: "en" | "pt") => (["USD", "BRL", "EUR"] as const).map((c) => spaces(formatMoney(-1234.5, c, lang)));
    expect(all("en")).toEqual(["-US$ 1,234.50", "-R$ 1,234.50", "-€ 1,234.50"]);
    expect(all("pt")).toEqual(["-US$ 1.234,50", "-R$ 1.234,50", "-€ 1.234,50"]);
    expect(spaces(formatMoney(0.5, "BTC", "pt", 8))).toBe("0,50000000 BTC");
  });

  it("never rounds base units", () => {
    const value = BigInt("1234567890123456789");
    expect(formatUnits(value, 18, "en")).toBe("1.234567890123456789");
    expect(formatUnits(value, 6, "pt")).toBe("1.234.567.890.123,456789");
    expect(formatUnits(BigInt(5), 0, "pt")).toBe("5");
  });

  it("writes numbers, percentages and dates", () => {
    expect([formatNumber(1_000_000, "en", 0), formatNumber(1_000_000, "pt", 0)]).toEqual(["1,000,000", "1.000.000"]);
    expect([formatPercent(-0.5, "en", 2), formatPercent(-0.5, "pt", 2)]).toEqual(["-0.50%", "-0,50%"]);
    expect([formatMonth("2026-08", "en"), formatMonth("2026-08", "pt")]).toEqual(["Aug 26", "ago/26"]);
    const at = new Date(2026, 11, 31, 15, 4, 5);
    expect(formatDateTime(at, "en")).toMatch(/^12\/31\/2026, 3:04:05\sPM$/);
    expect(formatDateTime(at, "pt")).toBe("31/12/2026, 15:04:05");
  });
});
