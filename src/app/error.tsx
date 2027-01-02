"use client";

import { useEffect } from "react";
import { useDict } from "@/context/LanguageContext";

/** Shown inside the root layout, so the header, the footer and Nia-ORB stay. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useDict().common.error;
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 py-24">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="text-text-secondary">{t.text}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-md border border-border px-5 py-2.5 text-sm font-medium text-text-primary hover:border-accent-blue"
      >
        {t.retry}
      </button>
    </div>
  );
}
