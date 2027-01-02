"use client";

import { useLayoutEffect } from "react";
import { crossesHome } from "@/lib/landing/new-document";

function onClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link?.href || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
  if (!crossesHome(location, link)) return;
  event.preventDefault();
  location.assign(link.href);
}

/**
 * In the root layout while the TradingView switch is on. A link from `/` to another page of
 * the site, or from another page to `/`, loads a new document. Leaving, because TradingView's
 * script runs in the page and must not go along to /trade, where wallets sign. Arriving,
 * because the widget needs the CSP of `/`, which only a new document gets.
 *
 * Back and forward need nothing: the two sides are never in the same document.
 */
export function NewDocumentLinks() {
  // In the same step that makes the links work: an effect would come a moment later, and a quick
  // click would stay in the old document. On <html>, not on the document: a click can be what makes
  // React finish the page, and by then the document's own listeners are already being called.
  useLayoutEffect(() => {
    const root = document.documentElement;
    // Capture: before next/link, which leaves a prevented click alone.
    root.addEventListener("click", onClick, true);
    return () => root.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
