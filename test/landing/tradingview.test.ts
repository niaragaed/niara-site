import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IndexTicker } from "@/components/IndexTicker";
import { en } from "@/lib/i18n/en";
import { MARKETS, findMarket } from "@/lib/landing/markets";
import { TAPE_MARKETS, TRADINGVIEW_TICKER, tapeName, tapeScript, tapeSlug, tapeSymbolUrl } from "@/lib/landing/tradingview";

/** What the widget does with `symbol-url` on a click (TradingView's "Customize links" page). */
const opened = (symbol: string) => {
  const [exchange, ticker] = symbol.split(":");
  return tapeSymbolUrl("https://niaraglobal.com")
    .replace("{tvexchange}", encodeURIComponent(exchange))
    .replace("{tvsymbol}", encodeURIComponent(ticker));
};

describe("TradingView's symbols", () => {
  it("open /trade with a slug that finds their own name", () => {
    for (const market of TAPE_MARKETS) {
      const { symbol, name } = market;
      expect(symbol).toMatch(/^[A-Z]+:[A-Z0-9_]+$/);
      const url = new URL(opened(symbol));
      expect(url.origin + url.pathname).toBe("https://niaraglobal.com/trade");
      expect(url.searchParams.get("market")).toBe(tapeSlug(symbol));
      expect(findMarket(tapeSlug(symbol), "en")?.name).toBe(name);
      expect(findMarket(tapeSlug(symbol), "pt")?.name).toBe(tapeName(market, "pt"));
    }
  });

  it("have slugs that are not repeated and not taken by the names", () => {
    const slugs = [...MARKETS.map((m) => m.slug), ...TAPE_MARKETS.map((m) => tapeSlug(m.symbol))];
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("name a CFD as a CFD, and never as the index it follows", () => {
    const official = /S&P 500|Nasdaq|Dow|Russell|Stoxx|FTSE|Nikkei|ASX/i;
    // Brokers and TradingView's own composites publish CFDs, never an official index.
    const cfdSources = /^(FOREXCOM|OANDA|CAPITALCOM|PEPPERSTONE|CMCMARKETS|TVC):/;
    for (const { symbol, name, kind } of TAPE_MARKETS) {
      expect(kind === "cfd", symbol).toBe(cfdSources.test(symbol));
      expect(/ CFD$/.test(name), name).toBe(kind === "cfd");
      if (kind === "cfd") expect(name).not.toMatch(official);
    }
  });

  it("are named in Portuguese as CFDs too", () => {
    for (const market of TAPE_MARKETS) {
      if (market.kind === "cfd") expect(tapeName(market, "pt")).toMatch(/^CFD de /);
      else expect(tapeName(market, "pt")).toBe(market.name);
    }
  });

  it("carry no price", () => {
    for (const market of TAPE_MARKETS) expect(Object.keys(market).filter((key) => key !== "pt").sort()).toEqual(["kind", "name", "symbol"]);
  });
});

describe("the widget's language", () => {
  it("is the one of the site, by TradingView's own code", () => {
    expect(tapeScript("en")).toBe("https://widgets.tradingview-widget.com/w/en/tv-ticker-tape.js");
    expect(tapeScript("pt")).toBe("https://widgets.tradingview-widget.com/w/br/tv-ticker-tape.js");
  });
});

describe("the ticker's switch", () => {
  const html = (tape?: boolean) => renderToStaticMarkup(createElement(IndexTicker, { tape }));

  it("is off unless it is set", () => {
    expect(TRADINGVIEW_TICKER).toBe(false);
    expect(html()).toBe(html(false));
    expect(html()).not.toMatch(/TradingView/i);
  });

  it("on, still renders every name from the server, and keeps the source line hidden until the widget works", () => {
    const on = html(true);
    const links = (page: string) => page.match(/href="[^"]*"/g);
    expect(links(on)).toEqual(links(html(false)));
    expect(on).toContain(en.landing.ticker.tapeSource);
    expect(on.slice(0, on.indexOf(en.landing.ticker.tapeSource)).split("<div").at(-1)).toMatch(/\binvisible\b/);
    expect(on).not.toContain("<tv-ticker-tape");
  });
});
