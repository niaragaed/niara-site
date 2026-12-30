// Copy of the landing page (/). The English and Portuguese dictionaries share this
// type, so neither can miss a key. The site renders English (`en.landing`); there is no
// language switch yet.

/** One product: a heading, a short explanation, up to three facts and the text of its link. */
export interface LandingSection {
  heading: string;
  text: string;
  facts: readonly string[];
  note?: string;
  link: string;
}

export interface LandingDictionary {
  meta: { title: string; description: string };
  ticker: {
    ariaLabel: string;
    /** Source and time of a licensed quote; nothing renders it while the feed is empty. */
    quoteNote: (source: string, time: string) => string;
    /** Beside TradingView's widget. */
    tapeSource: string;
    /** The widget shows its own short names and has no setting to change them. */
    tapeCfds: string;
  };
  /** The button that stops the ticker and the globe. */
  motion: { pause: string; play: string };
  hero: {
    heading: string;
    subtitle: string;
    text: string;
    /** Beside the orb: name and text read as one sentence, "Nia-ORB, through these assistants". */
    orbName: string;
    orbText: string;
    entriesNote: string;
    comingSoon: string;
    open: string;
    newTab: string;
    testnet: string;
    scroll: string;
  };
  /** The floating button of every page (NiaOrbButton). */
  orb: { button: string; comingSoon: string; close: string };
  sections: Record<"exchange" | "sme" | "wallet" | "register", LandingSection>;
}
