"use client";

import { useState } from "react";
import { useLang } from "@/context/LanguageContext";
import { amountText, translateAmount } from "@/lib/i18n/amount";

/**
 * The text of a field for amounts. When the language of the site changes, a typed amount is
 * rewritten in the new one, or "1,5" would turn into something else. `initial` is a plain
 * decimal ("0.5").
 */
export function useAmountText(initial = ""): [string, (text: string) => void] {
  const lang = useLang();
  const [typed, setTyped] = useState(() => ({ text: amountText(initial, lang), lang }));
  let { text } = typed;
  if (typed.lang !== lang) {
    // Adjusted while rendering, as React recommends for state that follows a prop.
    text = translateAmount(typed.text, typed.lang, lang);
    setTyped({ text, lang });
  }
  return [text, (next) => setTyped({ text: next, lang })];
}
