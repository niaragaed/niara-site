"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MOCK_EVOLUTION } from "@/lib/mock-portfolio";
import { useCurrency } from "@/context/CurrencyContext";
import { useDict } from "@/context/LanguageContext";
import { formatMonth, formatNumber } from "@/lib/i18n/format";

const PERIODS = { "3M": 3, "6M": 6, "12M": 12, max: MOCK_EVOLUTION.length };
type Period = keyof typeof PERIODS;

// local type (instead of Recharts' generic): avoids a variance conflict
// between the `content` inferred by <Tooltip> and an explicit
// <number, string> generic; these are the only fields we need.
type TooltipEntryValue = number | string | readonly (number | string)[] | undefined;

type ChartTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{
    value?: TooltipEntryValue;
    name?: string | number;
    color?: string;
    dataKey?: string | number | ((obj: unknown) => unknown);
  }>;
  format: (value: number) => string;
};

function toNumber(value: TooltipEntryValue): number {
  const raw = Array.isArray(value) ? value[0] : value;
  return Number(raw ?? 0);
}

function CustomTooltip({ active, payload, label, format }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-bg-elevated px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-medium text-text-primary">{label}</p>
      {payload.map((entry) => (
        <p
          key={String(entry.dataKey)}
          className="font-mono tabular-nums"
          style={{ color: entry.color }}
        >
          {entry.name}: {format(toNumber(entry.value))}
        </p>
      ))}
    </div>
  );
}

export function PortfolioEvolution() {
  const dict = useDict();
  const { format } = useCurrency();
  const [period, setPeriod] = useState<Period>("12M");

  const data = MOCK_EVOLUTION.slice(-PERIODS[period]).map((row) => ({ ...row, month: formatMonth(row.month, dict.lang) }));

  return (
    <div className="rounded-md border border-border bg-bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-text-primary">
          {dict.assets.evolution.title}
        </h2>
        <div role="group" aria-label={dict.assets.evolution.periodAriaLabel} className="flex items-center gap-1">
          {(Object.keys(PERIODS) as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                period === p
                  ? "bg-bg-elevated text-text-primary"
                  : "text-text-muted hover:text-text-secondary"
              }`}
            >
              {p === "max" ? dict.assets.evolution.max : p}
            </button>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "var(--color-border)" }}
            />
            <YAxis
              tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(value: number) => formatNumber(value, dict.lang, 0)}
            />
            <Tooltip
              cursor={{ fill: "var(--color-bg-elevated)" }}
              content={(props) => <CustomTooltip {...props} format={format} />}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "var(--color-text-secondary)" }}
            />
            <Bar
              dataKey="investedUsdt"
              name={dict.assets.evolution.investedValue}
              stackId="a"
              fill="var(--color-accent-blue)"
            />
            <Bar
              dataKey="gainUsdt"
              name={dict.assets.evolution.capitalGain}
              stackId="a"
              fill="var(--color-positive)"
              radius={[3, 3, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-[11px] text-text-muted">
        {dict.assets.evolution.description(data.length)}
      </p>
    </div>
  );
}
