// Apart from check-browsers.mjs, which waits for the files that also need this one.

/** What the checked builds are made with, whatever is in the clone's .env files. */
export const BUILD_ENV = {
  NEXT_PUBLIC_ENGINE_URL: "http://127.0.0.1:8787",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:8787/supabase",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
  // The addresses of the engine's vectors in test/exchange/intents.test.ts. Nothing answers at
  // 127.0.0.1: the checks do, in test/browser/exchange.mjs.
  NEXT_PUBLIC_SOLANA_DEVNET_RPC_URL: "http://127.0.0.1:8787/solana",
  NEXT_PUBLIC_SOLANA_DEVNET_PROGRAM_ID: "4vJ9JU1bJJE96FWSJKvHsmmFADCg4gpZQff4P3bkLKi",
  NEXT_PUBLIC_SOLANA_DEVNET_USDT_MINT: "CktRuQ2mttgRGkXJtyksdKHjUdc2C4TgDzyB98oEzy8",
  NEXT_PUBLIC_SOLANA_DEVNET_EXPLORER_TX: "https://explorer.solana.com/tx/{tx}?cluster=devnet",
  NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL: "http://127.0.0.1:8787/base",
  NEXT_PUBLIC_BASE_SEPOLIA_CHAIN_ID: "84532",
  NEXT_PUBLIC_BASE_SEPOLIA_SETTLEMENT: "0x00000000000000000000000000000000005e7701",
  NEXT_PUBLIC_BASE_SEPOLIA_USDT: "0x000000000000000000000000000000000000d001",
  NEXT_PUBLIC_BASE_SEPOLIA_EXPLORER_TX: "https://sepolia.basescan.org/tx/{tx}",
  NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: "",
  NEXT_PUBLIC_TRADINGVIEW_TICKER: "",
  NEXT_PUBLIC_AI_WHATSAPP_URL: "",
};
