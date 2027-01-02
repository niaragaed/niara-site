import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/ProfilePage";
import { TestnetBanner } from "@/components/web3/TestnetBanner";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getDict()).profile;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default function Page() {
  return (
    <>
      <TestnetBanner />
      <ProfilePage />
    </>
  );
}
