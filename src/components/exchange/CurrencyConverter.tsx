"use client";

import { useState } from "react";
import { ArrowUpDown, Bitcoin, CircleDollarSign, Coins, Gem } from "lucide-react";
import { convertCurrency, type ExchangeCurrency } from "@/lib/rates";
import { useCurrency } from "@/context/CurrencyContext";
import { useDict } from "@/context/LanguageContext";
import { useAmountText } from "@/components/ui/useAmountText";
import { amountHint, amountText, parseAmount } from "@/lib/i18n/amount";
import { formatNumber } from "@/lib/i18n/format";
import type { Lang } from "@/lib/i18n/languages";

const FEE_RATE = 0.001; // 0.1%: estimated Niara fee

type CurrencyMeta = {
  value: ExchangeCurrency;
  flagCode?: string;
};

const CURRENCIES: CurrencyMeta[] = [
  { value: "BRL", flagCode: "br" },
  { value: "USD", flagCode: "us" },
  { value: "EUR", flagCode: "eu" },
  { value: "ETH" },
  { value: "BTC" },
  { value: "USDC" },
  { value: "USDT" },
];

const QUICK_AMOUNTS = [100, 500, 1000, 10000];

function CurrencyIcon({ currency }: { currency: ExchangeCurrency }) {
  const meta = CURRENCIES.find((c) => c.value === currency);
  if (meta?.flagCode) {
    return (
      <span
        className={`fi fi-${meta.flagCode} rounded-[2px] text-lg`}
        aria-hidden="true"
      />
    );
  }
  switch (currency) {
    case "BTC":
      return <Bitcoin className="h-5 w-5 text-text-muted" aria-hidden="true" />;
    case "ETH":
      return <Gem className="h-5 w-5 text-text-muted" aria-hidden="true" />;
    case "USDC":
      return <Coins className="h-5 w-5 text-text-muted" aria-hidden="true" />;
    default:
      return (
        <CircleDollarSign className="h-5 w-5 text-text-muted" aria-hidden="true" />
      );
  }
}

const decimalsOf = (currency: ExchangeCurrency) => (currency === "BTC" || currency === "ETH" ? 6 : 2);

const formatAmount = (value: number, currency: ExchangeCurrency, lang: Lang) =>
  Number.isFinite(value) ? formatNumber(value, lang, decimalsOf(currency)) : "0";

const SUPPORTED: ExchangeCurrency[] = ["BRL", "USD", "EUR", "ETH", "BTC", "USDC", "USDT"];

export function CurrencyConverter() {
  const dict = useDict();
  const { lang } = dict;
  const { currency: globalCurrency } = useCurrency();
  const initialTo: ExchangeCurrency = (SUPPORTED as string[]).includes(
    globalCurrency,
  )
    ? (globalCurrency as ExchangeCurrency)
    : "BRL";

  const [from, setFrom] = useState<ExchangeCurrency>(
    initialTo === "USD" ? "BRL" : "USD",
  );
  const [to, setTo] = useState<ExchangeCurrency>(initialTo);
  const [amountInput, setAmountInput] = useAmountText("1000");

  const typed = parseAmount(amountInput, lang);
  const hint = amountHint(amountInput, dict);
  const amount = typed.ok ? Number(typed.value) : 0;
  const hasAmount = Number.isFinite(amount) && amount > 0;
  const convertedGross = hasAmount ? convertCurrency(amount, from, to) : 0;
  const fee = convertedGross * FEE_RATE;
  const convertedNet = convertedGross - fee;
  const unitRate = convertCurrency(1, from, to);

  function handleInvert() {
    const nextAmount = hasAmount
      ? amountText(convertedGross.toFixed(decimalsOf(to)), lang)
      : amountInput;
    setFrom(to);
    setTo(from);
    setAmountInput(nextAmount);
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-lg border border-border bg-bg-surface p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="converter-from-amount"
            className="mb-1 block text-xs text-text-muted"
          >
            {dict.exchange.converter.from}
          </label>
          <div className="flex items-center gap-2 rounded-md border border-border bg-bg-base px-3 py-2 focus-within:ring-1 focus-within:ring-accent-blue">
            <CurrencyIcon currency={from} />
            <input
              id="converter-from-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              aria-invalid={hint !== null}
              aria-describedby={hint ? "converter-from-hint" : undefined}
              value={amountInput}
              onChange={(event) => setAmountInput(event.target.value)}
              className="w-full bg-transparent font-mono text-base tabular-nums text-text-primary focus:outline-none"
            />
            <label htmlFor="converter-from-currency" className="sr-only">
              {dict.exchange.converter.fromCurrencyLabel}
            </label>
            <select
              id="converter-from-currency"
              value={from}
              onChange={(event) => setFrom(event.target.value as ExchangeCurrency)}
              className="rounded border border-border bg-bg-surface px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
            >
              {CURRENCIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInvert}
          aria-label={dict.exchange.converter.invert}
          className="mx-auto flex h-9 w-9 shrink-0 rotate-0 items-center justify-center rounded-full border border-border bg-bg-base text-text-secondary transition-colors hover:text-text-primary sm:rotate-90"
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex-1">
          <label
            htmlFor="converter-to-amount"
            className="mb-1 block text-xs text-text-muted"
          >
            {dict.exchange.converter.to}
          </label>
          <div className="flex items-center gap-2 rounded-md border border-border bg-bg-elevated px-3 py-2">
            <CurrencyIcon currency={to} />
            <output
              id="converter-to-amount"
              className="w-full font-mono text-base font-semibold tabular-nums text-text-primary"
            >
              {hasAmount ? formatAmount(convertedGross, to, lang) : "0"}
            </output>
            <label htmlFor="converter-to-currency" className="sr-only">
              {dict.exchange.converter.toCurrencyLabel}
            </label>
            <select
              id="converter-to-currency"
              value={to}
              onChange={(event) => setTo(event.target.value as ExchangeCurrency)}
              className="rounded border border-border bg-bg-surface px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
            >
              {CURRENCIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.value}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {hint && (
        <p id="converter-from-hint" role="status" className="mt-2 text-xs text-negative">
          {hint}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_AMOUNTS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setAmountInput(String(value))}
            className="rounded-full border border-border px-3 py-1 text-xs text-text-secondary transition-colors hover:border-accent-blue/40 hover:text-text-primary"
          >
            {formatNumber(value, lang, 0)}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-1 border-t border-border pt-4 font-mono text-xs tabular-nums text-text-secondary">
        <div className="flex flex-wrap justify-between gap-x-3">
          <span className="whitespace-nowrap font-sans">
            1 {from} ≈
          </span>
          <span className="ml-auto text-right text-text-primary">
            {formatAmount(unitRate, to, lang)} {to} {dict.exchange.converter.unitRateSuffix}
          </span>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 text-text-muted">
          <span className="font-sans">{dict.exchange.converter.estimatedFee}</span>
          <span className="ml-auto whitespace-nowrap">
            -{formatAmount(fee, to, lang)} {to}
          </span>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <span className="font-sans">{dict.exchange.converter.estimatedNet}</span>
          <span className="ml-auto whitespace-nowrap text-text-primary">
            {formatAmount(convertedNet, to, lang)} {to}
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled
        className="mt-5 w-full cursor-not-allowed rounded-md bg-gradient-primary px-4 py-2 text-sm font-semibold text-text-primary opacity-50"
      >
        {dict.exchange.converter.convert}
      </button>
      <p className="mt-2 text-center text-[11px] text-text-muted">
        {dict.exchange.converter.disclaimer}
      </p>
    </div>
  );
}
