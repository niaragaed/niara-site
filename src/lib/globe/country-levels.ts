// Which countries light up on the landing page's globe, and how much.
// The contract with the future server job is in docs/globe-data.md.

/** 0 = neutral, the same as a country without data. 4 = the strongest light. */
export type Level = 0 | 1 | 2 | 3 | 4;

/** All the site ever receives: a country and a level. Never a count, a city or a person. */
export interface CountryLevel {
  /** ISO 3166-1 alpha-2, upper case. */
  country: string;
  level: Level;
}

// Empty until KYC is live: there is no such data yet, so every country looks the same.
// Never fill it with examples, not even as a fallback.
export const COUNTRY_LEVELS: readonly CountryLevel[] = [];

const isCountryLevel = (entry: unknown): entry is CountryLevel => {
  if (typeof entry !== "object" || entry === null) return false;
  const { country, level, ...rest } = entry as Record<string, unknown>;
  return (
    Object.keys(rest).length === 0 &&
    typeof country === "string" &&
    /^[A-Z]{2}$/.test(country) &&
    typeof level === "number" &&
    [0, 1, 2, 3, 4].includes(level)
  );
};

/**
 * The level of each dot. An entry with anything besides a country and a level (a count, a
 * city) breaks the contract, so the whole input is refused and every dot stays neutral.
 */
export function dotLevels(dotCountries: readonly string[], input: readonly unknown[]): Uint8Array {
  const levels = new Uint8Array(dotCountries.length);
  if (!input.every(isCountryLevel)) return levels;
  const byCountry = new Map(input.map((entry) => [entry.country, entry.level]));
  dotCountries.forEach((country, i) => {
    levels[i] = byCountry.get(country) ?? 0;
  });
  return levels;
}
