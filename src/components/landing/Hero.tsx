import { Bot, ChevronDown, ExternalLink, FlaskConical, MessageCircle } from "lucide-react";
import { IndexTicker } from "@/components/IndexTicker";
import { en } from "@/lib/i18n/en";
import { AI_ENTRIES, type AiEntry } from "@/lib/landing/ai-entries";
import { HeroHorizon } from "./HeroHorizon";

const t = en.landing.hero;

/** The element after the hero, where "Scroll to discover" goes. */
export const DISCOVER_ID = "discover";

function Entry({ entry }: { entry: AiEntry }) {
  const Icon = entry.kind === "messenger" ? MessageCircle : Bot;
  const name = (
    <span className="flex items-center gap-2 font-medium text-text-primary">
      <Icon className="h-4 w-4 text-text-secondary" aria-hidden="true" />
      {entry.name}
    </span>
  );
  if (!entry.url) {
    return (
      <span className="flex flex-col items-center gap-0.5 px-2 py-2 text-sm sm:px-4">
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
      className="flex flex-col items-center gap-0.5 rounded-md px-2 py-2 text-sm sm:px-4 transition-colors hover:bg-bg-elevated/70 focus-visible:outline-2 focus-visible:outline-accent-cyan"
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
export function Hero() {
  return (
    <section
      data-scene="hero"
      aria-labelledby="hero-heading"
      // The header and the announcement bar above it take about 6.5rem.
      className="relative flex min-h-[calc(100svh-6.5rem)] flex-col overflow-hidden"
    >
      <IndexTicker />

      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-6 pt-8 text-center">
        <div data-scene-quiet className="flex w-full max-w-3xl flex-col items-center">
          <h1
            id="hero-heading"
            className="text-[clamp(5rem,min(23vw,28svh),17rem)] font-medium leading-[0.85] tracking-[0.02em]"
          >
            {t.heading}
          </h1>
          <p className="mt-5 font-display text-xl text-text-primary sm:mt-7 sm:text-3xl">{t.subtitle}</p>
          <p className="mt-3 max-w-xl text-balance text-base text-text-secondary sm:text-lg">{t.text}</p>

          <ul aria-label={t.entriesLabel} className="mt-7 flex flex-wrap justify-center gap-x-1 gap-y-2 sm:mt-9">
            {AI_ENTRIES.map((entry) => (
              <li key={entry.name}>
                <Entry entry={entry} />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-text-secondary">{t.entriesNote}</p>
        </div>
      </div>

      {/* The planet starts at the top of this block, so its bright edge never crosses the text. */}
      <div data-scene-slot className="relative flex min-h-36 flex-col items-center justify-end px-6 pb-6 text-center sm:min-h-[21svh]">
        <HeroHorizon />
        <div data-scene-quiet className="flex flex-col items-center gap-4">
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
