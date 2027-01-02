"use client";

import { useDict, useLang, useSetLang } from "@/context/LanguageContext";
import { LANGUAGES } from "@/lib/i18n/languages";

/** EN / PT. Lower than the logo beside it, so the header keeps its height. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const setLang = useSetLang();
  const dict = useDict();
  return (
    <div role="group" aria-label={dict.nav.language} className={`flex h-7 shrink-0 overflow-hidden rounded-md border border-border ${className}`}>
      {LANGUAGES.map(({ code, label, name, htmlLang }) => (
        <button
          key={code}
          type="button"
          lang={htmlLang}
          aria-label={`${label}, ${name}`}
          aria-pressed={code === lang}
          onClick={() => code !== lang && setLang(code)}
          className={`px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cyan ${
            code === lang ? "bg-bg-elevated text-text-primary" : "text-text-secondary hover:text-text-primary"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
