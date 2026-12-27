// The text tokens of globals.css keep WCAG AA contrast (4.5:1) on every surface token.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const src = fileURLToPath(new URL("../../src", import.meta.url));
const css = readFileSync(join(src, "app/globals.css"), "utf8");
const components = readdirSync(src, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => ({ file, source: readFileSync(join(src, file), "utf8") }));

function luminance(token: string): number {
  const hex = css.match(new RegExp(`--color-${token}: #([0-9a-f]{6});`))?.[1];
  if (!hex) throw new Error(`no hex value for --color-${token}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("text contrast", () => {
  for (const text of ["text-primary", "text-secondary", "text-muted"]) {
    it(`${text} is AA on every surface`, () => {
      for (const surface of ["bg-base", "bg-surface", "bg-elevated", "border"]) {
        expect((luminance(text) + 0.05) / (luminance(surface) + 0.05), surface).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it("the faintest text token is never faded further", () => {
    expect(components.filter(({ source }) => /text-text-muted\/\d/.test(source)).map(({ file }) => file)).toEqual([]);
  });
});
