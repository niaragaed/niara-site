"use client";

// The language of the page, for client components. The server reads the cookie and gives the
// root layout's language to the provider, so both render the same text. Changing it writes the
// cookie and asks the server for the page again: what was typed, the connected wallet and an
// order on its way stay as they are.
import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { dictionaryOf } from "@/lib/i18n/dictionaries";
import type { Dictionary } from "@/lib/i18n/en";
import { DEFAULT_LANG, langCookie, langFromCookies, type Lang } from "@/lib/i18n/languages";
import { TRADINGVIEW_TICKER } from "@/lib/landing/tradingview";

const LanguageContext = createContext<Lang>(DEFAULT_LANG);

export const useLang = (): Lang => useContext(LanguageContext);
export const useDict = (): Dictionary => dictionaryOf(useLang());

/** Renders the page again in the language of the cookie. */
function useRenderAgain() {
  const router = useRouter();
  return useCallback(() => {
    // TradingView's script comes in one language and runs once per document.
    if (TRADINGVIEW_TICKER && location.pathname === "/") location.reload();
    else router.refresh();
  }, [router]);
}

export function useSetLang(): (lang: Lang) => void {
  const renderAgain = useRenderAgain();
  return useCallback(
    (lang) => {
      document.cookie = langCookie(lang, location.hostname);
      renderAgain();
    },
    [renderAgain],
  );
}

/**
 * The choice can change while this page is not in sight: in another tab, or after it, when the
 * browser's Back button brings it back from memory. Without this, the header would stay in one
 * language and the next page would come in the other.
 */
export function FollowLanguage() {
  const lang = useLang();
  const renderAgain = useRenderAgain();
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible" && langFromCookies(document.cookie) !== lang) renderAgain();
    };
    const onShow = (event: PageTransitionEvent) => event.persisted && check();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", onShow);
    };
  }, [lang, renderAgain]);
  return null;
}

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LanguageContext value={lang}>{children}</LanguageContext>;
}
