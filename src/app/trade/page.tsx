import type { Metadata } from "next";
import { ExchangeTerminal } from "@/components/trade/ExchangeTerminal";
import { getDict, getLang } from "@/lib/i18n/server";
import { findMarket } from "@/lib/landing/markets";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).trade;
  return { title: t.metaTitle, description: t.metaDescription };
}

type TradePageProps = {
  // Next 16: searchParams is async.
  searchParams: Promise<{ asset?: string | string[]; market?: string | string[] }>;
};

export default async function TradePage({ searchParams }: TradePageProps) {
  const params = await searchParams;
  const assetParam = Array.isArray(params.asset) ? params.asset[0] : params.asset;

  // ?asset=<mint or token address> preselects the listing, if it exists.
  // ?market=<slug> comes from the home ticker. None of those markets is listed on Niara,
  // so a known slug only shows a notice; it never picks a listing. Unknown slugs do nothing.
  return <ExchangeTerminal initialAsset={assetParam} unlistedMarket={findMarket(params.market, await getLang())?.name} />;
}
