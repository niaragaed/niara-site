import { en, type Dictionary } from "./en";
import type { Lang } from "./languages";
import { pt } from "./pt";

/** `satisfies` makes a language without a dictionary a compile error. */
export const DICTIONARIES = { en, pt } satisfies Record<Lang, Dictionary>;

export const dictionaryOf = (lang: Lang): Dictionary => DICTIONARIES[lang];
