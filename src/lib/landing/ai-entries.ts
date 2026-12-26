// The hero's five ways into Niara through an assistant. None exists yet: each one becomes a
// link only when its variable holds a public https URL.
//
// Icons are neutral on purpose. Checked on 2026-12-26: Anthropic and OpenAI ask for
// permission to show their logos, xAI's guidelines and Google's icon rules could not be read,
// and Meta's WhatsApp logos come with terms Niara has not accepted. Do not add a vendor's
// logo without its written permission.
import { httpsUrl } from "@/lib/site-links";

export interface AiEntry {
  name: string;
  kind: "assistant" | "messenger";
  /** Null = "Coming soon", not clickable. */
  url: string | null;
}

// Next.js inlines only literal `process.env.NEXT_PUBLIC_X` reads.
export const AI_ENTRIES: readonly AiEntry[] = [
  { name: "Claude", kind: "assistant", url: httpsUrl(process.env.NEXT_PUBLIC_AI_CLAUDE_URL) },
  { name: "ChatGPT", kind: "assistant", url: httpsUrl(process.env.NEXT_PUBLIC_AI_CHATGPT_URL) },
  { name: "Grok", kind: "assistant", url: httpsUrl(process.env.NEXT_PUBLIC_AI_GROK_URL) },
  { name: "Gemini", kind: "assistant", url: httpsUrl(process.env.NEXT_PUBLIC_AI_GEMINI_URL) },
  { name: "WhatsApp", kind: "messenger", url: httpsUrl(process.env.NEXT_PUBLIC_AI_WHATSAPP_URL) },
];
