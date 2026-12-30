// The page for a crashed root layout must stand on its own. What it looks like in a real crash
// is checked in the browsers.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GlobalError from "@/app/global-error";
import { landingEn } from "@/lib/i18n/landing.en";
import { landingPt } from "@/lib/i18n/landing.pt";

const read = (path: string) => readFileSync(new URL(`../../src/${path}`, import.meta.url), "utf8");
const source = read("app/global-error.tsx");
const html = renderToStaticMarkup(createElement(GlobalError, { error: new Error("on purpose") }));

describe("the page for a crashed root layout", () => {
  it("has its own document and depends on nothing that may have crashed", () => {
    expect(html).toMatch(/^<html lang="en"><head>[\s\S]*<\/head><body/);
    const imports = [...source.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
    expect(imports).toEqual(["react", "@/components/ui/NiaOrbIcon", "@/lib/landing/orb-link"]);
    expect(read("components/ui/NiaOrbIcon.tsx").match(/^import .*$/gm)).toEqual(['import { NIA_ORB_ICON } from "./nia-orb-icon.art";']);
    expect(read("lib/landing/orb-link.ts")).not.toMatch(/^import /m);
  });

  it("uses only colors that are tokens of globals.css", () => {
    const tokens = new Set([...read("app/globals.css").matchAll(/--color-[\w-]+: (#[0-9a-f]{6});/g)].map((m) => m[1]));
    const used = [...source.matchAll(/#[0-9a-f]{3,8}\b/gi)].map((m) => m[0]);
    expect(used.length).toBeGreaterThan(10);
    for (const color of used) expect(tokens, color).toContain(color);
  });

  it("speaks both languages, with the words of the dictionary for Nia-ORB", () => {
    expect(html).toContain('<section lang="en"><h1>Niara could not be shown</h1>');
    expect(html).toContain('<section lang="pt-BR"><h1>Não foi possível mostrar a Niara</h1>');
    expect(html).toContain("Reload the page / Recarregar a página");
    expect(html).toContain(`aria-label="${landingEn.orb.button} / ${landingPt.orb.button}"`);
    for (const orb of [landingEn.orb, landingPt.orb]) expect(source).toContain(orb.comingSoon);
  });

  it("shows nothing of the error", () => {
    expect(html).not.toContain("on purpose");
  });
});
