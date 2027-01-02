// Words that exist only in English, to find copy that was left in it. Used on the dictionary
// (dictionary.test.ts) and on the pages themselves (test/browser/language.mjs).
const ENGLISH = new Set(
  (
    "the and of your you is are was were to with not this that these from by on at will can cannot only order orders book " +
    "wallets trade trades trading price prices asset assets network amount balance approval approve settlement settled listing " +
    "loading cancel connect open close search all yes try again failed error sign signed share fee issuer test settings mode"
  ).split(" "),
);
const NAMES = [
  // Phantom's own menu.
  /Settings → Developer Settings → Testnet Mode|Testnet Mode/g,
  /\bon-chain\b|\boff-chain\b/g,
  // Addresses of the site.
  /\/trade\b/g,
  // The chart library's own credit, which stays as it is delivered.
  /Charting by TradingView/g,
  // Fixed by the brief of the landing page.
  /AI agents/g,
];

/** The English words of a text that should be in Portuguese. */
export const englishIn = (text) =>
  (NAMES.reduce((rest, name) => rest.replace(name, ""), text).match(/\p{L}+/gu) ?? []).filter((word) => ENGLISH.has(word.toLowerCase()));
