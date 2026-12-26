import type { LandingDictionary } from "./landing.types";

export const landingPt: LandingDictionary = {
  ticker: {
    ariaLabel: "Mercados",
    quoteNote: (source, time) => `${source}, ${time}`,
  },
};
