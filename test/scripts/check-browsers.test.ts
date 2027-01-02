import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { crashingSite } from "../../scripts/check-browsers.mjs";

const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

describe("the copy of the site that the browser checks crash", () => {
  it("can still be made from the site as it is", () => {
    const files = crashingSite(read);
    expect(files["src/app/layout.tsx"]).toMatch(/crash=server.*throw new Error[\s\S]*<Crash when="crash=browser" \/>/);
    expect(files["src/app/global-error.tsx"]).toContain("ORB_WHATSAPP_URL = null");
  });

  it("stops the checks when a line it changes is gone, or they would pass without testing anything", () => {
    expect(() => crashingSite((file: string) => read(file).replace("<AnnouncementBar />", ""))).toThrow(/layout\.tsx has no single/);
  });
});
