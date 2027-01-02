"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Coins } from "lucide-react";
import { MOCK_ASSETS, assetName, type Asset } from "@/lib/mock-assets";
import { MOCK_HOLDINGS } from "@/lib/mock-portfolio";
import { useCurrency } from "@/context/CurrencyContext";
import { Flag } from "@/components/ui/Flag";
import { useDict } from "@/context/LanguageContext";
import type { Dictionary } from "@/lib/i18n/en";
import { formatDecimal, formatPercent } from "@/lib/i18n/format";

type Row = {
  symbol: string;
  asset: Asset;
  qty: number;
  avgPrice: number;
  currentPrice: number;
  totalValue: number;
  pctOfPortfolio: number;
  pl: number;
  plPct: number;
};

type SortKey =
  | "symbol"
  | "qty"
  | "avgPrice"
  | "currentPrice"
  | "totalValue"
  | "pctOfPortfolio"
  | "pl";

function buildRows(): Row[] {
  const assetBySymbol = new Map(MOCK_ASSETS.map((asset) => [asset.symbol, asset]));
  const rows: Row[] = [];

  for (const holding of MOCK_HOLDINGS) {
    const asset = assetBySymbol.get(holding.symbol);
    if (!asset) continue;
    const totalValue = holding.qty * asset.priceUsdt;
    const investedValue = holding.qty * holding.avgPriceUsdt;
    const pl = totalValue - investedValue;
    const plPct = investedValue > 0 ? (pl / investedValue) * 100 : 0;
    rows.push({
      symbol: asset.symbol,
      asset,
      qty: holding.qty,
      avgPrice: holding.avgPriceUsdt,
      currentPrice: asset.priceUsdt,
      totalValue,
      pctOfPortfolio: 0,
      pl,
      plPct,
    });
  }

  const grandTotal = rows.reduce((sum, row) => sum + row.totalValue, 0);
  return rows.map((row) => ({
    ...row,
    pctOfPortfolio: grandTotal > 0 ? (row.totalValue / grandTotal) * 100 : 0,
  }));
}

const columnsOf = ({ holdings }: Dictionary["assets"]): { key: SortKey; label: string; align?: "right" }[] => [
  { key: "symbol", label: holdings.asset },
  { key: "qty", label: holdings.quantity, align: "right" },
  { key: "avgPrice", label: holdings.avgPrice, align: "right" },
  { key: "currentPrice", label: holdings.currentPrice, align: "right" },
  { key: "totalValue", label: holdings.totalValue, align: "right" },
  { key: "pctOfPortfolio", label: holdings.pctOfPortfolio, align: "right" },
  { key: "pl", label: holdings.pl, align: "right" },
];

export function HoldingsTable() {
  const dict = useDict();
  const { format, formatPlain } = useCurrency();
  const [sortKey, setSortKey] = useState<SortKey>("totalValue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const rows = useMemo(() => buildRows(), []);

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const diff =
        sortKey === "symbol" ? a.symbol.localeCompare(b.symbol) : a[sortKey] - b[sortKey];
      return sortDir === "asc" ? diff : -diff;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  return (
    <div className="rounded-md border border-border bg-bg-surface">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-text-primary">{dict.assets.holdings.title}</h2>
      </div>

      {sortedRows.length === 0 ? (
        <p className="p-6 text-center text-sm text-text-muted">
          {dict.assets.holdings.empty}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-[10px] uppercase tracking-wide text-text-muted">
                {columnsOf(dict.assets).map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-2 font-normal ${col.align === "right" ? "text-right" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1 transition-colors hover:text-text-secondary ${
                        col.align === "right" ? "flex-row-reverse" : ""
                      }`}
                    >
                      {col.label}
                      {sortKey === col.key &&
                        (sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        ))}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => {
                const positive = row.pl >= 0;
                return (
                  <tr
                    key={row.symbol}
                    className="border-b border-border/60 font-mono tabular-nums"
                  >
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2 font-sans">
                        {row.asset.country ? (
                          <Flag country={row.asset.country} size="sm" />
                        ) : (
                          <Coins className="h-4 w-4 text-text-muted" aria-hidden="true" />
                        )}
                        <span className="font-medium text-text-primary">{row.symbol}</span>
                        <span className="hidden text-text-muted sm:inline">{assetName(row.asset, dict)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-right text-text-secondary">{formatDecimal(String(row.qty), dict.lang)}</td>
                    <td className="px-4 py-2 text-right text-text-secondary">
                      {formatPlain(row.avgPrice)}
                    </td>
                    <td className="px-4 py-2 text-right text-text-secondary">
                      {formatPlain(row.currentPrice)}
                    </td>
                    <td className="px-4 py-2 text-right text-text-primary">
                      {format(row.totalValue)}
                    </td>
                    <td className="px-4 py-2 text-right text-text-secondary">
                      {formatPercent(row.pctOfPortfolio, dict.lang, 1)}
                    </td>
                    <td
                      className={`px-4 py-2 text-right ${positive ? "text-positive" : "text-negative"}`}
                    >
                      {positive ? "+" : ""}
                      {format(row.pl)} ({positive ? "+" : ""}
                      {formatPercent(row.plPct, dict.lang, 2)})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
