// The visitor's language in server components. In client components: useLang and useDict
// (src/context/LanguageContext.tsx).
import { cookies } from "next/headers";
import type { Dictionary } from "./en";
import { dictionaryOf } from "./dictionaries";
import { LANG_COOKIE, parseLang, type Lang } from "./languages";

export async function getLang(): Promise<Lang> {
  return parseLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getDict(): Promise<Dictionary> {
  return dictionaryOf(await getLang());
}
