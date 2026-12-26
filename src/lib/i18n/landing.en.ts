import type { LandingDictionary } from "./landing.types";

export const landingEn: LandingDictionary = {
  meta: {
    title: "Niara — Space Money",
    description:
      "Learn, manage and invest with AI agents or on your own. Niara runs on public test networks: test tokens, no real value.",
  },
  ticker: {
    ariaLabel: "Markets",
    quoteNote: (source, time) => `${source}, ${time}`,
  },
  hero: {
    heading: "Niara",
    subtitle: "Space Money",
    text: "Learn, manage and invest with AI agents or on your own.",
    entriesLabel: "Use Niara from",
    entriesNote: "These names belong to their owners. Niara has no partnership with them.",
    comingSoon: "Coming soon",
    open: "Open",
    newTab: "(opens in a new tab)",
    testnet: "Testnet only: test tokens, no real value.",
    scroll: "Scroll to discover",
  },
};
