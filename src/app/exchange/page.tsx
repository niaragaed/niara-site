import type { Metadata } from "next";
import { CurrencyConverter } from "@/components/exchange/CurrencyConverter";
import { RateGrid } from "@/components/exchange/RateGrid";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).exchange;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function ExchangePage() {
  const dict = await getDict();
  return (
    <div className="flex min-h-[70vh] flex-col bg-bg-base">
      <div className="border-b border-warning/30 bg-warning/10 px-4 py-2 text-center text-xs text-text-secondary sm:text-sm">
        <span className="font-semibold text-warning">{dict.common.demoLabel}</span> —{" "}
        {dict.exchange.demoBanner}
      </div>

      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl text-text-primary sm:text-3xl">
            {dict.exchange.heading}
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            {dict.exchange.subheading}
          </p>
        </div>

        <CurrencyConverter />

        <div className="mt-8">
          <RateGrid />
        </div>
      </div>
    </div>
  );
}
