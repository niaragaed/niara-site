import type { Metadata } from "next";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { TestnetBanner } from "@/components/web3/TestnetBanner";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).assets;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default function AssetsPage() {
  return (
    <>
      <TestnetBanner />
      <PortfolioPage />
    </>
  );
}
