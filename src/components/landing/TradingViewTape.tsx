"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "@/components/landing/MotionToggle";
import { useLang } from "@/context/LanguageContext";
import type { Lang } from "@/lib/i18n/languages";
import { afterPaint } from "@/lib/landing/after-paint";
import { isMotionPaused } from "@/lib/landing/motion";
import { TAPE_MARKETS, tapeScript, tapeSymbolUrl } from "@/lib/landing/tradingview";

/** A widget with no data after this long is taken out again. */
const GIVE_UP_MS = 15_000;

const SETTINGS = {
  symbols: TAPE_MARKETS.map((m) => m.symbol).join(","),
  theme: "dark",
  transparent: "",
  "item-size": "compact",
  "hide-chart": "",
  // The logos of the exchanges and indices. TradingView's own logo is not affected.
  "hide-logo": "",
};

let script: Promise<void> | undefined;

/** Adds TradingView's script, once per document: a change of language on `/` loads a new one. */
function loadScript(lang: Lang): Promise<void> {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.type = "module";
    tag.src = tapeScript(lang);
    tag.onload = () => resolve();
    tag.onerror = () => reject(new Error("TradingView's script did not load"));
    document.head.append(tag);
  });
  return script;
}

/**
 * The CSP is the one the document was loaded with, and only the one of `/` allows the widget.
 * NewDocumentLinks makes every link to `/` load a new one; if something ever goes around it,
 * the names stay.
 */
function loadedAsHome(): boolean {
  const [entry] = performance.getEntriesByType("navigation");
  return Boolean(entry) && new URL(entry.name).pathname === "/";
}

/**
 * TradingView's Ticker Tape. Its logo and attribution line are part of it and stay as they
 * come. It loads after the page has painted and calls `onReady` once its data is there. If it
 * is blocked or fails, nothing happens and the names stay.
 */
export function TradingViewTape({ onReady }: { onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const lang = useLang();
  const [focused, setFocused] = useState(false);
  const paused = useMotionPaused();
  const still = paused || focused;

  useEffect(() => {
    const element = host.current;
    if (!element || !loadedAsHome()) return;
    let tape: HTMLElement | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    const cancel = afterPaint(() => {
      loadScript(lang).then(
        () => {
          if (cancelled) return;
          tape = document.createElement("tv-ticker-tape");
          for (const [name, value] of Object.entries(SETTINGS)) tape.setAttribute(name, value);
          tape.setAttribute("symbol-url", tapeSymbolUrl(location.origin));
          tape.toggleAttribute("disable-scroll", isMotionPaused());
          // The widget says so itself when it has data; without that it would show empty boxes.
          // The event is not in TradingView's docs. If it ever goes away, the names stay.
          tape.addEventListener("tv-widget-ready", () => {
            clearTimeout(timer);
            onReady();
          }, { once: true });
          timer = setTimeout(() => tape?.remove(), GIVE_UP_MS);
          element.append(tape);
        },
        () => {
          // Blocked or offline: the names stay.
        },
      );
    });
    return () => {
      cancelled = true;
      cancel();
      clearTimeout(timer);
      tape?.remove();
    };
  }, [onReady, lang]);

  useEffect(() => {
    host.current?.firstElementChild?.toggleAttribute("disable-scroll", still);
  }, [still]);

  // The widget stops by itself under the pointer, but not for the keyboard.
  return <div ref={host} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />;
}
