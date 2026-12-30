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
    tapeSource: "Market data by TradingView. Not Niara prices.",
    tapeCfds: "SPX500, NAS100, GOLD and similar are CFDs, not official indices.",
  },
  motion: { pause: "Pause the animations", play: "Resume the animations" },
  hero: {
    heading: "Niara",
    subtitle: "Space Money",
    text: "Learn, manage and invest with AI agents or on your own.",
    orbName: "Nia-ORB",
    orbText: "through these assistants",
    entriesNote: "These names belong to their owners. Niara has no partnership with them.",
    comingSoon: "Coming soon",
    open: "Open",
    newTab: "(opens in a new tab)",
    testnet: "Testnet only: test tokens, no real value.",
    scroll: "Scroll to discover",
  },
  orb: {
    button: "Talk to Nia-ORB on WhatsApp",
    comingSoon: "Nia-ORB on WhatsApp is coming soon.",
    close: "Close",
  },
  sections: {
    exchange: {
      heading: "Exchange",
      text: "Buy and sell tokenized securities from your own wallet, on test networks for now. Niara approves every listing and never holds your assets.",
      facts: [
        "Your order is a message you sign. Niara's order engine matches it, and the trade settles on-chain in a single transaction.",
        "The contracts cap the trading fee at 0.5%. The issuer of an eligible asset earns 20% of that fee back.",
        "The contracts are on four test networks: Solana devnet, Base Sepolia, Robinhood Chain testnet and Tempo testnet.",
      ],
      note: "The lights on this globe will show where Niara's users are. That data does not exist yet, so today every country looks the same.",
      link: "Open the testnet terminal",
    },
    sme: {
      heading: "SME",
      text: "For small and medium-sized companies to raise money by offering investors tokenized shares of their capital. Real offerings are planned; today it is a demonstration.",
      facts: [
        "You can try the whole path: a company signs up and publishes an offering, and an investor reserves a part of it.",
        "Test investments are recorded on Ethereum Sepolia and Solana devnet, with test tokens.",
        "The offerings you see are fictional. Real ones depend on authorization from the CVM, Brazil's securities regulator.",
      ],
      link: "Open Niara SMEs",
    },
    wallet: {
      heading: "Wallet",
      text: "An account you open with a passkey: your face, your fingerprint or your device's PIN. There is no password and no recovery phrase.",
      facts: [
        "The keys stay on your devices or in your password manager. Niara holds no part of them.",
        "An AI agent gets a key of its own, with limits the program enforces on-chain. Above a limit, only you can approve.",
        "It runs on Solana devnet with test tokens, and it has not been audited.",
      ],
      link: "Open Niara Wallet",
    },
    register: {
      heading: "Register",
      text: "On-chain proof that a document existed, who signed it and when.",
      facts: [
        "Your file never leaves your browser. Only its SHA-256 fingerprint goes on-chain.",
        "You sign with your own wallet, on any of six public test networks.",
        "A record is extra evidence. It does not replace a notary and has no automatic legal effect.",
      ],
      link: "Open Niara Register",
    },
  },
};
