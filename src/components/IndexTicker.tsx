"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Bitcoin, Coins } from "lucide-react";
import { MotionToggle, useMotionPaused } from "@/components/landing/MotionToggle";
import { TradingViewTape } from "@/components/landing/TradingViewTape";
import { Flag } from "@/components/ui/Flag";
import { useDict } from "@/context/LanguageContext";
import { MARKETS, MARKET_FEED, displayQuote, marketHref, utcTime, type Market, type MarketFeed } from "@/lib/landing/markets";
import { TRADINGVIEW_TICKER } from "@/lib/landing/tradingview";

function MarketIcon({ market }: { market: Market }) {
  if (market.flag) return <Flag country={market.flag} />;
  const Icon = market.icon === "bitcoin" ? Bitcoin : Coins;
  return <Icon className="h-4 w-4 text-text-secondary" aria-hidden="true" />;
}

/** A licensed quote with its source and time. Renders nothing for an incomplete one. */
function Quote({ feed, slug }: { feed: MarketFeed; slug: string }) {
  const { lang, landing } = useDict();
  const t = landing.ticker;
  const quote = displayQuote(feed[slug]);
  if (!quote) return null;
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-mono tabular-nums text-text-primary">{quote.value}</span>
      <span className="text-xs text-text-secondary">
        {t.quoteNote(quote.source, utcTime(quote.asOf, lang))}
      </span>
    </span>
  );
}

/** `copy`: the second run of cards that makes the loop seamless. For the eye and the mouse only. */
function Cards({ feed, copy = false }: { feed: MarketFeed; copy?: boolean }) {
  return (
    <ul aria-hidden={copy || undefined} className={`flex gap-3 pr-3 ${copy ? "motion-reduce:hidden" : ""}`}>
      {MARKETS.map((market) => (
        <li key={market.slug}>
          <Link
            href={marketHref(market.slug)}
            prefetch={false}
            tabIndex={copy ? -1 : undefined}
            className="flex items-center gap-2.5 whitespace-nowrap rounded-md border border-border bg-bg-surface/80 px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-accent-blue/60 hover:text-text-primary focus-visible:border-accent-cyan focus-visible:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cyan"
          >
            <MarketIcon market={market} />
            {market.name}
            <Quote feed={feed} slug={market.slug} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The strip of names: flag and name, each linking to /trade. It stops with its button, and
 * while the pointer or the keyboard focus is on it. With reduced motion it does not move at
 * all (it scrolls by hand instead).
 */
function Names({ feed, still, className = "" }: { feed: MarketFeed; still: boolean; className?: string }) {
  const t = useDict().landing.ticker;
  return (
    <nav
      aria-label={t.ariaLabel}
      // Browsers leave a card that is partly in sight cut at the edge: show all of it. For the
      // keyboard only, as below.
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
      }}
      // Focusing a card makes the browser scroll the strip to it. Undo that when the focus
      // leaves, or the loop would restart from the middle and run out of cards.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollLeft = 0;
      }}
      // A name the loop has carried past the left edge cannot be scrolled back to, so the strip
      // returns to its start for the keyboard. A mouse press must not move it: focus-visible.
      className={`group min-w-0 flex-1 overflow-hidden py-3 motion-reduce:overflow-x-auto [&:has(:focus-visible)>div]:animate-none ${className}`}
    >
      <div
        data-paused={still || undefined}
        className="flex w-max animate-ticker group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] data-paused:[animation-play-state:paused] motion-reduce:animate-none"
      >
        <Cards feed={feed} />
        <Cards feed={feed} copy />
      </div>
    </nav>
  );
}

/**
 * The markets under the header. With the TradingView switch on, their widget covers the strip
 * of names once it works, in space kept for it from the start, so nothing moves. The names
 * stay under it for the keyboard, which cannot reach the widget's symbols: they show while one
 * of them has the focus.
 */
export function IndexTicker({ feed = MARKET_FEED, tape = TRADINGVIEW_TICKER }: { feed?: MarketFeed; tape?: boolean }) {
  const t = useDict().landing.ticker;
  const paused = useMotionPaused();
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // The button is outside the strip, or its own focus and hover would hold the strip still.
  const toggle = <MotionToggle className="border-r border-border/60" />;
  if (!tape) {
    return (
      <div className="flex w-full border-b border-border/60">
        {toggle}
        <Names feed={feed} still={paused} />
      </div>
    );
  }
  return (
    <div className="flex w-full flex-wrap border-b border-border/60 bg-bg-base/80 lg:flex-nowrap">
      {toggle}
      {/* 78px is the height of the compact widget with its attribution line. */}
      <div className="relative flex min-h-[78px] min-w-0 flex-1 flex-col justify-center">
        <Names
          feed={feed}
          still={paused}
          // With reduced motion the strip has a scrollbar, and must still fit in the 78px. Under
          // the widget it rests at its start, or a focused name could be off the left edge.
          className={`w-full flex-none motion-reduce:py-1 ${ready ? "[&>div]:animate-none pointer-events-none absolute inset-0 z-10 flex items-center opacity-0 focus-within:pointer-events-auto focus-within:bg-bg-base focus-within:opacity-100" : ""}`}
        />
        {/* `invisible` alone is not enough: the widget draws its loading boxes with
            `visibility: visible`, over the names. Nothing inside can undo the opacity. */}
        <div inert={!ready} className={ready ? "w-full" : "invisible absolute inset-x-0 top-0 opacity-0"}>
          <TradingViewTape onReady={onReady} />
        </div>
      </div>
      <div className={`w-full px-4 pb-1.5 text-center text-xs text-text-secondary lg:flex lg:w-64 lg:flex-col lg:justify-center lg:border-l lg:border-border/60 lg:py-1.5 lg:text-left ${ready ? "" : "invisible"}`}>
        <p className="font-medium text-text-primary max-lg:inline">{t.tapeSource}</p> <p className="max-lg:inline">{t.tapeCfds}</p>
      </div>
    </div>
  );
}
