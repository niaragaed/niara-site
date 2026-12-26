import type { LandingDictionary } from "./landing.types";

export const landingEn: LandingDictionary = {
  ticker: {
    ariaLabel: "Markets",
    quoteNote: (source, time) => `${source}, ${time}`,
  },
};
