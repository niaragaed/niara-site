// The markets named in the home ticker. Names and flags only: there is no price here
// and none may be added by hand. A number can only arrive through `MarketFeed` below.
//
// None of these is listed on Niara, and /trade?market=<slug> says so. When one is, give it
// its network and token address here and have /trade select exactly that listing. Never match
// by symbol: any issuer can choose the symbol "DAX".
//
// With TradingView's widget on (tradingview.ts), its tape covers these names. They stay in the
// page as its fallback and as the way to reach a market by keyboard.
import type { Lang } from "../i18n/languages";
import { TAPE_MARKETS, tapeName, tapeSlug } from "./tradingview";

interface MarketBase {
  /** Used in `/trade?market=<slug>`. Part of a public URL: never rename one. */
  slug: string;
  name: string;
}

/** An index has its country's flag; a crypto asset has no country, so it has an icon. */
export type Market = MarketBase & ({ flag: string; icon?: never } | { icon: "bitcoin" | "coins"; flag?: never });

export const MARKETS: readonly Market[] = [
  { slug: "sp-500", name: "S&P 500", flag: "us" },
  { slug: "nasdaq", name: "NASDAQ", flag: "us" },
  { slug: "dow-jones", name: "DOW JONES", flag: "us" },
  { slug: "russell-2000", name: "RUSSELL 2000", flag: "us" },
  { slug: "vix", name: "VIX", flag: "us" },
  { slug: "euro-stoxx-50", name: "EURO STOXX 50", flag: "eu" },
  { slug: "dax", name: "DAX", flag: "de" },
  { slug: "ftse-100", name: "FTSE 100", flag: "gb" },
  { slug: "cac-40", name: "CAC 40", flag: "fr" },
  { slug: "sse", name: "SSE", flag: "cn" },
  { slug: "nikkei-225", name: "NIKKEI 225", flag: "jp" },
  { slug: "hang-seng", name: "HANG SENG", flag: "hk" },
  { slug: "nifty-50", name: "NIFTY 50", flag: "in" },
  { slug: "ibovespa", name: "IBOVESPA", flag: "br" },
  { slug: "kospi", name: "KOSPI", flag: "kr" },
  { slug: "asx-200", name: "ASX 200", flag: "au" },
  { slug: "tsx", name: "TSX", flag: "ca" },
  { slug: "btc", name: "BTC", icon: "bitcoin" },
  { slug: "usdc", name: "USDC", icon: "coins" },
  { slug: "usdt", name: "USDT", icon: "coins" },
];

export const marketHref = (slug: string) => `/trade?market=${slug}`;

/** The market of a `?market=` value, or null for anything that is not a known slug. */
export function findMarket(param: string | string[] | undefined, lang: Lang): MarketBase | null {
  const slug = Array.isArray(param) ? param[0] : param;
  const named = MARKETS.find((m) => m.slug === slug);
  if (named) return named;
  const onTape = TAPE_MARKETS.find((m) => tapeSlug(m.symbol) === slug);
  return onTape ? { slug: tapeSlug(onTape.symbol), name: tapeName(onTape, lang) } : null;
}

/** One quote of a licensed market data feed, already formatted for display. */
export interface MarketQuote {
  value: string;
  /** Who published the number. Shown next to it. */
  source: string;
  /** When it was published: ISO 8601 with a time zone. Shown next to it. */
  asOf: string;
}

/** Market slug → quote. */
export type MarketFeed = Readonly<Record<string, MarketQuote | undefined>>;

// Empty until Niara licenses a feed. Replace with that feed's data, never with typed-in numbers.
export const MARKET_FEED: MarketFeed = {};

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

/**
 * EN "12/1/2026, 10:00:00 AM UTC", PT "01/12/2026, 10:00:00 UTC". Written out instead of Intl: the server's and the browser's
 * Intl can put a different space before AM and PM, which breaks hydration, and Node reads all
 * its locale data from disk the first time it formats a date.
 */
export function utcTime(iso: string, lang: Lang): string {
  const at = new Date(iso);
  const two = (n: number) => String(n).padStart(2, "0");
  const hours = at.getUTCHours();
  const minutes = `${two(at.getUTCMinutes())}:${two(at.getUTCSeconds())}`;
  if (lang === "pt") return `${two(at.getUTCDate())}/${two(at.getUTCMonth() + 1)}/${at.getUTCFullYear()}, ${two(hours)}:${minutes} UTC`;
  const day = `${at.getUTCMonth() + 1}/${at.getUTCDate()}/${at.getUTCFullYear()}`;
  return `${day}, ${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"} UTC`;
}

/** The quote if it may be shown: it needs a value, a source and a past timestamp. */
export function displayQuote(quote: MarketQuote | undefined, now = Date.now()): MarketQuote | null {
  if (!quote || !quote.value.trim() || !quote.source.trim() || !ISO_WITH_ZONE.test(quote.asOf)) return null;
  const at = Date.parse(quote.asOf);
  return Number.isFinite(at) && at <= now ? quote : null;
}
