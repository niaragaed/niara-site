// Copy of the landing page (/). The English and Portuguese dictionaries share this
// type, so neither can miss a key. The site renders English (`en.landing`); there is no
// language switch yet.

export interface LandingDictionary {
  ticker: {
    ariaLabel: string;
    /** Source and time of a licensed quote; nothing renders it while the feed is empty. */
    quoteNote: (source: string, time: string) => string;
  };
}
