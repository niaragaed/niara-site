import { convertCurrency, type ExchangeCurrency } from "@/lib/rates";
import { formatNumber, formatPercent } from "@/lib/i18n/format";
import type { Lang } from "@/lib/i18n/languages";
import { getDict } from "@/lib/i18n/server";

type Pair = { base: ExchangeCurrency; quote: ExchangeCurrency };

const PAIRS: Pair[] = [
  { base: "USDT", quote: "BTC" },
  { base: "USDT", quote: "BRL" },
  { base: "BTC", quote: "USDT" },
  { base: "USDT", quote: "USD" },
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

// TODO: replace with a real feed. The 24h change is illustrative only,
// generated deterministically (no Math.random) from the pair.
function mockChange(pairKey: string): number {
  const seed = hashString(pairKey);
  return ((seed % 400) - 200) / 100; // from -2.00% to +2.00%
}

const formatRate = (value: number, lang: Lang) => formatNumber(value, lang, value >= 100 ? 2 : value >= 1 ? 4 : 6);

export async function RateGrid() {
  const dict = await getDict();
  return (
    <div className="rounded-lg border border-border bg-bg-surface">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-text-primary">
          {dict.exchange.rateGrid.title}
        </h2>
        <p className="mt-0.5 text-[11px] text-text-muted">
          {dict.exchange.rateGrid.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x">
        {PAIRS.map((pair) => {
          const key = `${pair.base}${pair.quote}`;
          const rate = convertCurrency(1, pair.base, pair.quote);
          const change = mockChange(key);
          const positive = change >= 0;
          return (
            <div
              key={key}
              className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0"
            >
              <span className="font-mono text-sm text-text-secondary">
                {pair.base}/{pair.quote}
              </span>
              <div className="text-right font-mono text-sm tabular-nums">
                <div className="text-text-primary">{formatRate(rate, dict.lang)}</div>
                <div
                  className={`text-xs ${positive ? "text-positive" : "text-negative"}`}
                >
                  {positive ? "+" : ""}
                  {formatPercent(change, dict.lang, 2)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
