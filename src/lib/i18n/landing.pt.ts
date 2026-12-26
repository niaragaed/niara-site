import type { LandingDictionary } from "./landing.types";

export const landingPt: LandingDictionary = {
  meta: {
    title: "Niara — Espaço do Dinheiro",
    description:
      "Aprenda, gerencie e invista com AI agents ou diretamente. A Niara roda em redes públicas de teste: tokens de teste, sem valor real.",
  },
  ticker: {
    ariaLabel: "Mercados",
    quoteNote: (source, time) => `${source}, ${time}`,
  },
  hero: {
    heading: "Niara",
    subtitle: "Espaço do Dinheiro",
    text: "Aprenda, gerencie e invista com AI agents ou diretamente.",
    entriesLabel: "Use a Niara pelo",
    entriesNote: "Esses nomes pertencem aos seus donos. A Niara não tem parceria com eles.",
    comingSoon: "Em breve",
    open: "Abrir",
    newTab: "(abre em uma nova aba)",
    testnet: "Somente testnet: tokens de teste, sem valor real.",
    scroll: "Role para descobrir",
  },
};
