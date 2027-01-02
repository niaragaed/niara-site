import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return (await getDict()).landing.meta;
}

export default function Home() {
  return <Landing />;
}
