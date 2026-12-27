"use client";

import Link from "next/link";
import { Bitcoin, Coins } from "lucide-react";
import { MotionToggle, useMotionPaused } from "@/components/landing/MotionToggle";
import { Flag } from "@/components/ui/Flag";
import { en } from "@/lib/i18n/en";
import { MARKETS, MARKET_FEED, displayQuote, marketHref, utcTime, type Market, type MarketFeed } from "@/lib/landing/markets";

const t = en.landing.ticker;

function MarketIcon({ market }: { market: Market }) {
  if (market.flag) return <Flag country={market.flag} />;
  const Icon = market.icon === "bitcoin" ? Bitcoin : Coins;
  return <Icon className="h-4 w-4 text-text-secondary" aria-hidden="true" />;
}

/** A licensed quote with its source and time. Renders nothing for an incomplete one. */
function Quote({ feed, slug }: { feed: MarketFeed; slug: string }) {
  const quote = displayQuote(feed[slug]);
  if (!quote) return null;
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-mono tabular-nums text-text-primary">{quote.value}</span>
      <span className="text-xs text-text-secondary">
        {t.quoteNote(quote.source, utcTime(quote.asOf))}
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
 * The strip of markets under the header: flag and name, each linking to /trade. It stops
 * with its button, and while the pointer or the keyboard focus is on it. With reduced motion
 * it does not move at all (it scrolls by hand instead).
 */
export function IndexTicker({ feed = MARKET_FEED }: { feed?: MarketFeed }) {
  const paused = useMotionPaused();
  return (
    <div className="flex w-full border-b border-border/60">
      {/* Outside the strip, or its own focus and hover would hold the strip still. */}
      <MotionToggle className="border-r border-border/60" />
      <nav
        aria-label={t.ariaLabel}
        // Focusing a card makes the browser scroll the strip to it. Undo that when the focus
        // leaves, or the loop would restart from the middle and run out of cards.
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollLeft = 0;
        }}
        className="group min-w-0 flex-1 overflow-hidden py-3 motion-reduce:overflow-x-auto"
      >
        <div
          data-paused={paused || undefined}
          className="flex w-max animate-ticker group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] data-paused:[animation-play-state:paused] motion-reduce:animate-none"
        >
          <Cards feed={feed} />
          <Cards feed={feed} copy />
        </div>
      </nav>
    </div>
  );
}
