// The components against the artist's files in design/: same drawing, and nothing that can
// reach or be reached by the rest of the page.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NiaOrbAnimated } from "@/components/ui/NiaOrbAnimated";
import { NiaOrbIcon } from "@/components/ui/NiaOrbIcon";

const file = (name: string) => readFileSync(new URL(`../../design/${name}.svg`, import.meta.url), "utf8");

/** Every element with its attributes, in order, without the root, the title and the style. */
const shapes = (svg: string) =>
  [...svg.replace(/<!--[\s\S]*?-->|<title[\s\S]*?<\/title>|<style>[\s\S]*?<\/style>/g, "").matchAll(/<(\w+)((?:\s+[\w:-]+="[^"]*")*)\s*\/?>/g)]
    .filter(([, tag]) => tag !== "svg")
    .map(([, tag, attributes]) => `${tag}${attributes}`);

const icon = renderToStaticMarkup(createElement(NiaOrbIcon));
const two = renderToStaticMarkup(createElement(Fragment, null, createElement(NiaOrbAnimated), createElement(NiaOrbAnimated)));
const [first, second] = two.split("</svg>");
const prefix = (svg: string) => svg.match(/id="([\w-]*?)nia-orb-figure"/)?.[1] ?? "";
const style = (svg: string) => svg.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? "";
const cssOnly = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");

/** SHA-256 of every d and points value, in document order, one per line. */
const drawing = (svg: string) =>
  createHash("sha256").update([...svg.matchAll(/\s(?:d|points)="([^"]*)"/g)].map((m) => m[1]).join("\n")).digest("hex");

// The final art, as the founder approved it on December 30, 2026. A new drawing needs a new
// approval, and then new hashes.
const FINAL_ART = {
  "nia-orb": "5a50612959fffc7f931b8f73c4e8e738f99985ef6969bc0a84a3867d66ebfd46",
  "nia-orb-animated": "a58fdaaa3d6a041a80dd734d0e1dea2d6d79042d1ae10c01dae042de2a96e0f3",
  "nia-orb-icon": "d47cf2f4592b1445bafc653775bf7e8fc1e319317eb47c3c5c577fa8da711279",
};

describe("Nia-ORB", () => {
  it("is the final art in design/", () => {
    for (const [name, hash] of Object.entries(FINAL_ART)) expect(drawing(file(name)), name).toBe(hash);
  });

  it("has the same shapes as the files, in the same order", () => {
    expect(shapes(file("nia-orb-icon")).length).toBeGreaterThan(20);
    expect(shapes(icon)).toEqual(shapes(file("nia-orb-icon")));
    expect(prefix(first)).not.toBe("");
    expect(shapes(first.replaceAll(prefix(first), ""))).toEqual(shapes(file("nia-orb-animated")));
  });

  it("has the same animation as the file", () => {
    expect(cssOnly(style(first).replaceAll(prefix(first), ""))).toBe(cssOnly(style(file("nia-orb-animated"))));
    expect(style(first)).toContain("prefers-reduced-motion:reduce");
  });

  it("never repeats an id, and points only at its own", () => {
    expect(icon).not.toMatch(/\sid=|url\(/);
    const ids = [...two.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(20);
    expect(new Set(ids).size).toBe(ids.length);
    for (const svg of [first, second]) {
      const own = new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      for (const [, target] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(own).toContain(target);
    }
  });

  it("styles nothing outside itself: every selector and keyframe carries the instance's prefix", () => {
    for (const svg of [first, second]) {
      const css = cssOnly(style(svg));
      const own = prefix(svg);
      const keyframes = [...css.matchAll(/@keyframes([\w-]+)\{/g)].map((m) => m[1]);
      expect(keyframes).toHaveLength(6);
      for (const name of keyframes) expect(name.startsWith(own), name).toBe(true);
      const rules = css.replace(/@keyframes[\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, "").replace(/@media\([^)]*\)\{/, "");
      const selectors = [...rules.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((m) => m[1].split(","));
      expect(selectors.length).toBeGreaterThan(8);
      for (const selector of selectors) expect(selector).toMatch(new RegExp(`^[#.]${own}nia-[a-z-]+$`));
    }
  });

  it("is vector only, with fixed colors and no metadata", () => {
    for (const svg of [icon, two, file("nia-orb"), file("nia-orb-icon"), file("nia-orb-animated")]) {
      expect(svg).not.toMatch(/currentColor|<image|<script|<metadata|<foreignObject|href=/i);
    }
  });
});
