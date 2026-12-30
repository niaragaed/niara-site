/**
 * The one address the Nia-ORB button may open: `https://wa.me/<digits>`, with at most a
 * `text`. Anything else gives null and the button says "coming soon". It is fixed at build
 * time and nothing is ever added to it: no page address, account, balance or other user data.
 */
export function whatsappUrl(value: string | undefined): string | null {
  const [, address, query] = /^(https:\/\/wa\.me\/[1-9]\d{6,14})(?:\?(text=[^&#\s]*))?$/.exec(value?.trim() ?? "") ?? [];
  if (!address) return null;
  return query ? `${address}?${query}` : address;
}

// Next.js inlines only literal `process.env.NEXT_PUBLIC_X` reads.
export const ORB_WHATSAPP_URL = whatsappUrl(process.env.NEXT_PUBLIC_AI_WHATSAPP_URL);
