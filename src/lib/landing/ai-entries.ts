// The hero's five assistants through which Nia-ORB, Niara's agent, will be reached. None works
// yet: each one becomes a link only when its variable holds a public https URL.
//
// Names only, on purpose. The orb stands once beside the group and never on a name, where it
// would look like that company's logo. Checked on 2026-12-26: Anthropic and OpenAI ask for
// permission to show their logos, xAI's guidelines and Google's icon rules could not be read,
// and Meta's WhatsApp logos come with terms Niara has not accepted. Do not add a vendor's
// logo without its written permission.
import { httpsUrl } from "@/lib/site-links";
import { ORB_WHATSAPP_URL } from "./orb-link";

export interface AiEntry {
  name: string;
  /** Null = "Coming soon", not clickable. */
  url: string | null;
}

// Next.js inlines only literal `process.env.NEXT_PUBLIC_X` reads.
export const AI_ENTRIES: readonly AiEntry[] = [
  { name: "Claude", url: httpsUrl(process.env.NEXT_PUBLIC_AI_CLAUDE_URL) },
  { name: "ChatGPT", url: httpsUrl(process.env.NEXT_PUBLIC_AI_CHATGPT_URL) },
  { name: "Grok", url: httpsUrl(process.env.NEXT_PUBLIC_AI_GROK_URL) },
  { name: "Gemini", url: httpsUrl(process.env.NEXT_PUBLIC_AI_GEMINI_URL) },
  { name: "WhatsApp", url: ORB_WHATSAPP_URL },
];
