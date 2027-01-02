import Link from "next/link";
import { getDict } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = (await getDict()).common.notFound;
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 py-24">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="text-text-secondary">{t.text}</p>
      <Link href="/" className="rounded-md border border-border px-5 py-2.5 text-sm font-medium text-text-primary hover:border-accent-blue">
        {t.home}
      </Link>
    </div>
  );
}
