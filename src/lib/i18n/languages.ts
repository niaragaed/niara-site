// The languages of the site, and the cookie that keeps the visitor's choice. Everything that
// depends on the list reads it from here: a new language is a line in LANGUAGES and a
// dictionary (dictionaries.ts).

export const LANGUAGES = [
  { code: "en", label: "EN", name: "English", htmlLang: "en", locale: "en-US" },
  { code: "pt", label: "PT", name: "Português", htmlLang: "pt-BR", locale: "pt-BR" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

/** The first visit is always in English, whatever language the browser asks for. */
export const DEFAULT_LANG: Lang = "en";

/** Not `niara_lang`: that one is the Niara Wallet's own host-only cookie. */
export const LANG_COOKIE = "niara_ui_lang";
const ONE_YEAR = 365 * 24 * 60 * 60;
const SITE_DOMAIN = "niaraglobal.com";

/** The language of a cookie value. Anything but an exact code is English. */
export function parseLang(value: string | null | undefined): Lang {
  return LANGUAGES.find((language) => language.code === value)?.code ?? DEFAULT_LANG;
}

export const languageInfo = (lang: Lang) => LANGUAGES.find((language) => language.code === lang) ?? LANGUAGES[0];

/**
 * The text for `document.cookie`. On niaraglobal.com and its subdomains the choice is shared
 * by all of them; anywhere else (a preview address, localhost) it stays on that host.
 */
export function langCookie(lang: Lang, hostname: string): string {
  const host = hostname.toLowerCase();
  const shared = host === SITE_DOMAIN || host.endsWith(`.${SITE_DOMAIN}`);
  return `${LANG_COOKIE}=${lang}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax; Secure${shared ? `; Domain=${SITE_DOMAIN}` : ""}`;
}

/** The language in a `document.cookie` or `Cookie` header text. */
export function langFromCookies(cookies: string): Lang {
  const pair = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${LANG_COOKIE}=`));
  return parseLang(pair?.slice(LANG_COOKIE.length + 1));
}
