// illustrative data: replace with an on-chain read of the connected wallet

export type Holding = {
  symbol: string;
  qty: number;
  avgPriceUsdt: number;
};

export const MOCK_HOLDINGS: Holding[] = [
  { symbol: "PETR4", qty: 400, avgPriceUsdt: 13.2 },
  { symbol: "VALE3", qty: 250, avgPriceUsdt: 17.1 },
  { symbol: "AAPL", qty: 18, avgPriceUsdt: 204 },
  { symbol: "NVDA", qty: 12, avgPriceUsdt: 123 },
  { symbol: "SPY", qty: 6, avgPriceUsdt: 615 },
  { symbol: "GOLD", qty: 900, avgPriceUsdt: 2.94 },
  { symbol: "BTC", qty: 0.35, avgPriceUsdt: 60300 },
  { symbol: "USDC", qty: 1800, avgPriceUsdt: 1 },
];

export type MonthlyEvolution = {
  /** "2026-08"; formatMonth writes it in the language of the page. */
  month: string;
  investedUsdt: number;
  gainUsdt: number;
};

// monthly series (last 12 months): invested amount and accumulated capital
// gain, month by month. Amounts in USDT (the site's internal unit).
export const MOCK_EVOLUTION: MonthlyEvolution[] = [
  { month: "2025-08", investedUsdt: 24600, gainUsdt: 450 },
  { month: "2025-09", investedUsdt: 26700, gainUsdt: 900 },
  { month: "2025-10", investedUsdt: 28800, gainUsdt: -300 },
  { month: "2025-11", investedUsdt: 30300, gainUsdt: 150 },
  { month: "2025-12", investedUsdt: 32400, gainUsdt: 1200 },
  { month: "2026-01", investedUsdt: 34500, gainUsdt: 1800 },
  { month: "2026-02", investedUsdt: 36900, gainUsdt: 1050 },
  { month: "2026-03", investedUsdt: 38700, gainUsdt: 2100 },
  { month: "2026-04", investedUsdt: 40200, gainUsdt: 2700 },
  { month: "2026-05", investedUsdt: 41700, gainUsdt: 2250 },
  { month: "2026-06", investedUsdt: 42900, gainUsdt: 3000 },
  { month: "2026-07", investedUsdt: 43944, gainUsdt: 3381 },
];
