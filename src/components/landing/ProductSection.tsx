import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { getDict } from "@/lib/i18n/server";
import type { LandingSection } from "@/lib/i18n/landing.types";

const LINK_CLASS =
  "inline-flex items-center gap-2 rounded-md border border-text-secondary/50 bg-bg-base/60 px-5 py-3 text-sm font-semibold text-text-primary transition-colors hover:border-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan";

const FADE = "transparent, black var(--fade), black calc(100% - var(--fade)), transparent";

/**
 * Darkens the scene behind the text, with soft edges: while the page scrolls, the planet's lit
 * edge passes behind it, and the text must keep its contrast. The sky on that side is calm, so
 * the backing does not show as a box.
 */
function TextBacking() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-[calc(-1*var(--fade))] -z-10 bg-bg-base/80 [--fade:1.5rem] md:[--fade:4rem]"
      style={{ maskImage: `linear-gradient(to right, ${FADE}), linear-gradient(${FADE})`, maskComposite: "intersect" }}
    />
  );
}

/**
 * One product, one screen. `href` is a route of this site or another product's URL; null (its
 * variable is unset) hides the link. `aside` goes beside the text on wide screens, below it
 * on narrow ones.
 */
export async function ProductSection({
  id,
  copy,
  href,
  aside,
}: {
  id: string;
  copy: LandingSection;
  href: string | null;
  aside?: ReactNode;
}) {
  const dict = await getDict();
  const external = href?.startsWith("https://");
  return (
    <section
      id={id}
      data-scene={id}
      aria-labelledby={`${id}-heading`}
      className="relative flex min-h-svh items-center px-6 pb-20 pt-28"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative max-w-lg">
          <TextBacking />
          <h2 id={`${id}-heading`} className="text-5xl font-medium leading-none tracking-[0.01em] sm:text-7xl">
            {copy.heading}
          </h2>
          <p className="mt-6 text-pretty text-lg leading-relaxed text-text-primary sm:text-xl">{copy.text}</p>
          <ul className="mt-8 space-y-4 text-base leading-relaxed text-text-secondary">
            {copy.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          {copy.note && <p className="mt-8 text-sm leading-relaxed text-text-secondary">{copy.note}</p>}
          {href && (
            <p className="mt-10">
              {external ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                  {copy.link}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only"> {dict.nav.externalHint}</span>
                </a>
              ) : (
                <Link href={href} className={LINK_CLASS}>
                  {copy.link}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </p>
          )}
        </div>
        {aside}
      </div>
    </section>
  );
}
