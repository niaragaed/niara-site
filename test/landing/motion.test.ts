import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IndexTicker } from "@/components/IndexTicker";
import { isMotionPaused, onMotionChange, setMotionPaused } from "@/lib/landing/motion";

afterEach(() => setMotionPaused(false));

describe("landing motion switch", () => {
  it("starts on, and tells its listeners only about changes", () => {
    const listener = vi.fn();
    const forget = onMotionChange(listener);
    expect(isMotionPaused()).toBe(false);
    setMotionPaused(true);
    setMotionPaused(true);
    expect(isMotionPaused()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    forget();
    setMotionPaused(false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("gives the ticker a named button, before the cards and outside the strip that hover and focus hold still", () => {
    const html = renderToStaticMarkup(createElement(IndexTicker));
    const button = html.match(/<button [^>]*>/)?.[0] ?? "";
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-label="Pause the animations"');
    expect(html.indexOf("<button")).toBeLessThan(html.indexOf("<nav"));
  });
});
