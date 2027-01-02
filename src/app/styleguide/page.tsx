import { NiaOrbAnimated } from "@/components/ui/NiaOrbAnimated";
import { NiaOrbIcon } from "@/components/ui/NiaOrbIcon";
import { formatNumber, formatPercent } from "@/lib/i18n/format";
import { getDict } from "@/lib/i18n/server";

type Swatch = {
  label: string;
  hex: string;
  className: string;
};

const surfaceSwatches: Swatch[] = [
  { label: "bg-base", hex: "#05070E", className: "bg-bg-base" },
  { label: "bg-surface", hex: "#0A0E1A", className: "bg-bg-surface" },
  { label: "bg-elevated", hex: "#111728", className: "bg-bg-elevated" },
  { label: "border", hex: "#1C2438", className: "bg-border" },
];

const textSwatches: Swatch[] = [
  { label: "text-primary", hex: "#F4F6FB", className: "bg-text-primary" },
  { label: "text-secondary", hex: "#A6B0C3", className: "bg-text-secondary" },
  { label: "text-muted", hex: "#838EA1", className: "bg-text-muted" },
];

const accentSwatches: Swatch[] = [
  { label: "accent-blue", hex: "#2E6BFF", className: "bg-accent-blue" },
  { label: "accent-violet", hex: "#7B3FE4", className: "bg-accent-violet" },
  { label: "accent-cyan", hex: "#38BDF8", className: "bg-accent-cyan" },
];

const semanticSwatches: Swatch[] = [
  { label: "positive", hex: "#16C784", className: "bg-positive" },
  { label: "negative", hex: "#F6465D", className: "bg-negative" },
  { label: "warning", hex: "#F0B90B", className: "bg-warning" },
];

function SwatchGrid({ swatches }: { swatches: Swatch[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {swatches.map((swatch) => (
        <div key={swatch.label} className="flex flex-col gap-2">
          <div
            className={`h-16 rounded-lg border border-border ${swatch.className}`}
          />
          <div>
            <p className="text-sm text-text-primary">{swatch.label}</p>
            <p className="font-mono text-xs text-text-muted">{swatch.hex}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function StyleGuide() {
  const dict = await getDict();
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-16 px-6 py-16">
      <header className="flex flex-col gap-2 border-b border-border pb-8">
        <h1 className="text-3xl font-semibold">{dict.styleguide.title}</h1>
        <p className="text-text-muted">{dict.styleguide.subtitle}</p>
      </header>

      <Section title={dict.styleguide.surfaces}>
        <SwatchGrid swatches={surfaceSwatches} />
      </Section>

      <Section title={dict.styleguide.text}>
        <SwatchGrid swatches={textSwatches} />
      </Section>

      <Section title={dict.styleguide.accent}>
        <SwatchGrid swatches={accentSwatches} />
        <div className="flex flex-col gap-2">
          <div className="h-16 w-full rounded-lg bg-gradient-primary sm:w-1/2" />
          <div>
            <p className="text-sm text-text-primary">{dict.styleguide.primaryGradient}</p>
            <p className="font-mono text-xs text-text-muted">
              linear-gradient(135deg, #2E6BFF, #7B3FE4)
            </p>
          </div>
        </div>
      </Section>

      <Section title={dict.styleguide.semantic}>
        <SwatchGrid swatches={semanticSwatches} />
      </Section>

      <Section title={dict.styleguide.typography}>
        <div className="flex flex-col gap-6">
          <h1 className="font-display text-5xl font-bold tracking-[0.2em] text-text-primary">
            NIARA
          </h1>
          <p className="max-w-2xl font-sans text-base text-text-secondary">
            {dict.styleguide.typographyBody}
          </p>
          <p className="font-mono text-2xl tabular-nums text-text-primary">
            BTC/USD {formatNumber(67240.15, dict.lang, 2)}{" "}
            <span className="text-positive">+{formatPercent(2.34, dict.lang, 2)}</span>{" "}
            <span className="text-negative">{formatPercent(-1.08, dict.lang, 2)}</span>
          </p>
        </div>
      </Section>

      <Section title={dict.styleguide.buttonsLinks}>
        <div className="flex flex-wrap items-center gap-4">
          <button className="rounded-md bg-gradient-primary px-5 py-2.5 font-sans text-sm font-medium text-text-primary">
            {dict.styleguide.primaryButton}
          </button>
          <button className="rounded-md border border-border px-5 py-2.5 font-sans text-sm font-medium text-text-primary">
            {dict.styleguide.secondaryButton}
          </button>
          <a
            href="#"
            className="font-sans text-sm font-medium text-accent-cyan underline underline-offset-4"
          >
            {dict.styleguide.featuredLink}
          </a>
        </div>
      </Section>

      <Section title={dict.styleguide.cards}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-bg-surface p-6">
            <p className="font-display text-lg text-text-primary">
              {dict.styleguide.surfaceCardTitle}
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              {dict.styleguide.surfaceCardText}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-bg-elevated p-6">
            <p className="font-display text-lg text-text-primary">
              {dict.styleguide.elevatedCardTitle}
            </p>
            <p className="mt-2 text-sm text-text-secondary">
              {dict.styleguide.elevatedCardText}
            </p>
          </div>
        </div>
      </Section>

      <Section title={dict.styleguide.niaOrb}>
        {/* Two of each on purpose: their ids and animations must not mix. */}
        <div className="flex flex-wrap items-end gap-6">
          <NiaOrbIcon className="h-6 w-6" />
          <NiaOrbIcon className="h-12 w-12" />
          <NiaOrbAnimated className="h-32 w-32" />
          <NiaOrbAnimated className="h-48 w-48" />
        </div>
        <p className="mt-4 text-sm text-text-secondary">{dict.styleguide.niaOrbText}</p>
      </Section>
    </div>
  );
}
