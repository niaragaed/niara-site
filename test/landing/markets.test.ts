import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IndexTicker } from "@/components/IndexTicker";
import { MARKETS, displayQuote, findMarket, marketHref, utcTime, type MarketFeed } from "@/lib/landing/markets";

/** The text a visitor sees, one entry per card. */
const cards = (feed?: MarketFeed) =>
  [...renderToStaticMarkup(createElement(IndexTicker, { feed })).matchAll(/<a [^>]*>(.*?)<\/a>/g)].map((m) =>
    m[1].replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(),
  );

describe("ticker markets", () => {
  it("has unique URL-safe slugs and links each card to /trade?market=<slug>", () => {
    const slugs = MARKETS.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(marketHref("nikkei-225")).toBe("/trade?market=nikkei-225");
  });

  it("carries no price, value or percentage", () => {
    for (const m of MARKETS) {
      expect(Object.keys(m).filter((k) => !["slug", "name", "flag", "icon"].includes(k))).toEqual([]);
    }
  });

  it("finds a known slug and ignores anything else", () => {
    expect(findMarket("sp-500", "en")?.name).toBe("S&P 500");
    expect(findMarket(["dax", "sp-500"], "en")?.name).toBe("DAX");
    for (const bad of [undefined, "", "nope", "SP-500", "constructor", "__proto__", "<script>", []]) {
      expect(findMarket(bad, "en")).toBeNull();
    }
  });
});

describe("market feed slot", () => {
  const now = Date.parse("2026-12-26T12:00:00Z");
  const quote = { value: "5,000.00", source: "Licensed feed", asOf: "2026-12-26T11:45:00Z" };

  it("renders a number only with a source and a timestamp", () => {
    expect(displayQuote(quote, now)).toEqual(quote);
    expect(displayQuote(undefined, now)).toBeNull();
    expect(displayQuote({ ...quote, source: " " }, now)).toBeNull();
    expect(displayQuote({ ...quote, asOf: "" }, now)).toBeNull();
    expect(displayQuote({ ...quote, asOf: "today" }, now)).toBeNull();
    expect(displayQuote({ ...quote, value: "" }, now)).toBeNull();
  });

  it("shows names only while the feed is empty, in both runs of the strip", () => {
    const names = MARKETS.map((m) => m.name);
    expect(cards()).toEqual([...names, ...names]);
  });

  it("puts the source and the time next to a number, and drops a number that lacks them", () => {
    const asOf = "2026-12-01T10:00:00Z";
    const shown = cards({ dax: { ...quote, asOf }, "cac-40": { ...quote, asOf, source: "" } });
    expect(shown).toContain("DAX 5,000.00 Licensed feed, 12/1/2026, 10:00:00 AM UTC");
    expect(shown).toContain("CAC 40");
  });

  it("writes a time in UTC, in the order of the language", () => {
    expect(utcTime("2026-12-01T00:05:09Z", "en")).toBe("12/1/2026, 12:05:09 AM UTC");
    expect(utcTime("2026-12-31T21:30:00-03:00", "en")).toBe("1/1/2027, 12:30:00 AM UTC");
    expect(utcTime("2026-07-04T12:00:00Z", "en")).toBe("7/4/2026, 12:00:00 PM UTC");
    expect(utcTime("2026-07-04T23:59:59Z", "en")).toBe("7/4/2026, 11:59:59 PM UTC");
    expect(utcTime("2026-12-31T21:30:00-03:00", "pt")).toBe("01/01/2027, 00:30:00 UTC");
  });

  it("refuses a timestamp without a time zone or in the future", () => {
    expect(displayQuote({ ...quote, asOf: "2026-12-26T11:45:00" }, now)).toBeNull();
    expect(displayQuote({ ...quote, asOf: "2026-12-27T11:45:00Z" }, now)).toBeNull();
  });
});
