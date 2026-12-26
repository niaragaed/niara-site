import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = en.landing.meta;

export default function Home() {
  return <Landing />;
}
