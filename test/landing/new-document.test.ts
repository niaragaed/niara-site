import { describe, expect, it } from "vitest";
import { crossesHome } from "@/lib/landing/new-document";

const crosses = (from: string, to: string) => crossesHome(new URL(from, "https://niaraglobal.com"), new URL(to, "https://niaraglobal.com"));

describe("a link loads a new document", () => {
  it("into and out of the landing page", () => {
    for (const page of ["/docs", "/trade", "/trade?market=dax", "/no-such-page"]) {
      expect(crosses(page, "/"), page).toBe(true);
      expect(crosses(page, "/#exchange"), page).toBe(true);
      expect(crosses("/", page), page).toBe(true);
    }
  });

  it("and not anywhere else", () => {
    expect(crosses("/docs", "/trade")).toBe(false);
    expect(crosses("/", "/#discover")).toBe(false);
    expect(crosses("/docs", "https://example.com/")).toBe(false);
  });
});
