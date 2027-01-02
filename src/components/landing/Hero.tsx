import { ChevronDown, ExternalLink, FlaskConical } from "lucide-react";
import { IndexTicker } from "@/components/IndexTicker";
import { NiaOrbIcon } from "@/components/ui/NiaOrbIcon";
import { getDict } from "@/lib/i18n/server";
import { AI_ENTRIES, type AiEntry } from "@/lib/landing/ai-entries";
import { TRADINGVIEW_TICKER } from "@/lib/landing/tradingview";
import { HeroHorizon } from "./HeroHorizon";

/** On a small phone the TradingView ticker has its source text below it, so the rest gives way. */
const tight = TRADINGVIEW_TICKER
  ? { text: "max-sm:short:pt-1 max-sm:short:pb-1", list: "max-sm:short:mt-1.5", slot: "max-sm:short:min-h-0 max-sm:short:pt-2 max-sm:short:pb-1" }
  : { text: "", list: "", slot: "" };

/** The element after the hero, where "Scroll to discover" goes. */
export const DISCOVER_ID = "discover";

async function Entry({ entry }: { entry: AiEntry }) {
  const t = (await getDict()).landing.hero;
  const name = <span className="font-medium text-text-primary">{entry.name}</span>;
  if (!entry.url) {
    return (
      <span className="flex flex-col items-center gap-0.5 px-2 py-2 text-sm sm:px-3">
        {name}
        <span className="text-xs text-text-secondary">{t.comingSoon}</span>
      </span>
    );
  }
  return (
    <a
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center gap-0.5 rounded-md px-2 py-2 text-sm sm:px-3 transition-colors hover:bg-bg-elevated/70 focus-visible:outline-2 focus-visible:outline-accent-cyan"
    >
      {name}
      <span className="flex items-center gap-1 text-xs text-accent-cyan">
        {t.open}
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
        <span className="sr-only"> {t.newTab}</span>
      </span>
    </a>
  );
}

/** First screen: the ticker, then the wordmark above the edge of a planet lit from behind. */
export async function Hero() {
  const t = (await getDict()).landing.hero;
  return (
    <section
      data-scene="hero"
      aria-labelledby="hero-heading"
      // The header and the announcement bar above it take about 6.5rem, or 8rem where the bar's
      // text wraps. On a `short` screen everything here is tighter, so the testnet line and the
      // link below it stay on the first screen.
      className="relative flex min-h-[calc(100svh-8rem)] flex-col overflow-hidden sm:min-h-[calc(100svh-6.5rem)]"
    >
      <IndexTicker />

      <div className={`flex flex-1 flex-col items-center justify-center px-6 pb-6 pt-8 text-center short:pb-3 short:pt-3 ${tight.text}`}>
        <div data-scene-quiet className="flex w-full max-w-3xl flex-col items-center">
          <h1
            id="hero-heading"
            className="text-[clamp(5rem,min(23vw,28svh),17rem)] font-medium leading-[0.85] tracking-[0.02em] short:text-[clamp(5rem,min(23vw,23svh),17rem)]"
          >
            {t.heading}
          </h1>
          <p className="mt-5 font-display text-xl text-text-primary sm:mt-7 sm:text-3xl short:mt-3">{t.subtitle}</p>
          <p className="mt-3 max-w-xl text-balance text-base text-text-secondary sm:text-lg short:mt-2">{t.text}</p>

          <div className={`mt-7 flex flex-col items-center gap-2 sm:mt-9 lg:w-max lg:flex-row lg:gap-4 short:mt-3 short:gap-1 lg:short:gap-4 ${tight.list}`}>
            <p id="nia-orb-name" className="flex items-center gap-2 text-left text-sm text-text-secondary lg:whitespace-nowrap lg:border-r lg:border-border lg:pr-4">
              <NiaOrbIcon className="h-9 w-9 shrink-0 lg:h-12 lg:w-12" />
              <span className="lg:flex lg:flex-col">
                <span className="font-display text-base font-medium text-text-primary">{t.orbName}</span>
                <span className="lg:sr-only">, </span>
                <span>{t.orbText}</span>
              </span>
            </p>
            <ul aria-labelledby="nia-orb-name" className="flex flex-wrap justify-center gap-x-1 gap-y-2 short:gap-y-0">
              {AI_ENTRIES.map((entry) => (
                <li key={entry.name}>
                  <Entry entry={entry} />
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2 text-xs text-text-secondary short:mt-1">{t.entriesNote}</p>
        </div>
      </div>

      {/* The planet starts at the top of this block, so its bright edge never crosses the text. */}
      <div data-scene-slot className={`relative flex min-h-36 flex-col items-center justify-end px-6 pb-6 text-center sm:min-h-[21svh] short:min-h-[15svh] short:pb-3 ${tight.slot}`}>
        <HeroHorizon />
        <div data-scene-quiet className="flex flex-col items-center gap-4 short:gap-1">
          <p className="flex items-center gap-2 text-sm text-text-secondary">
            <FlaskConical className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            {t.testnet}
          </p>
          <a
            href={`#${DISCOVER_ID}`}
            className="flex flex-col items-center gap-1 rounded-md px-3 py-1 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent-cyan"
          >
            {t.scroll}
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
