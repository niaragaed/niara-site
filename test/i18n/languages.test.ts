import { describe, expect, it } from "vitest";
import { LANGUAGES, LANG_COOKIE, langCookie, langFromCookies, parseLang } from "@/lib/i18n/languages";

describe("the language cookie", () => {
  it("is niara_ui_lang: a year, Lax, Secure, the whole site", () => {
    expect(LANG_COOKIE).toBe("niara_ui_lang");
    expect(langCookie("pt", "localhost")).toBe("niara_ui_lang=pt; Path=/; Max-Age=31536000; SameSite=Lax; Secure");
  });

  it("is shared by niaraglobal.com and its subdomains, and by no other host", () => {
    for (const host of ["niaraglobal.com", "www.niaraglobal.com", "exchange.niaraglobal.com", "NiaraGlobal.com"]) {
      expect(langCookie("en", host), host).toMatch(/; Domain=niaraglobal\.com$/);
    }
    for (const host of ["localhost", "127.0.0.1", "niara-site.vercel.app", "notniaraglobal.com", "niaraglobal.com.example.org", "niaraglobal.com.br"]) {
      expect(langCookie("en", host), host).not.toMatch(/Domain/);
    }
  });

  it("is English for anything but an exact code", () => {
    for (const { code } of LANGUAGES) expect(parseLang(code)).toBe(code);
    for (const bad of [undefined, null, "", "PT", "pt-BR", "pt ", "de", "en,pt", "constructor", "__proto__", "<script>"]) {
      expect(parseLang(bad), String(bad)).toBe("en");
    }
  });

  it("is read by its exact name", () => {
    expect(langFromCookies("a=1; niara_ui_lang=pt; b=2")).toBe("pt");
    expect(langFromCookies("niara_lang=pt")).toBe("en");
    expect(langFromCookies("x_niara_ui_lang=pt")).toBe("en");
    expect(langFromCookies("niara_ui_lang=xx")).toBe("en");
    expect(langFromCookies("")).toBe("en");
  });
});
