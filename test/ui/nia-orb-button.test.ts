import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NiaOrbButton } from "@/components/NiaOrbButton";
import { landingEn } from "@/lib/i18n/landing.en";
import { landingPt } from "@/lib/i18n/landing.pt";
import { ORB_WHATSAPP_URL, whatsappUrl } from "@/lib/landing/orb-link";

// Not a real number: 555-01xx is reserved for fiction.
const CHAT = "https://wa.me/12025550123";
const html = (url: string | null, copy = landingEn.orb) => renderToStaticMarkup(createElement(NiaOrbButton, { url, copy }));

describe("the WhatsApp address", () => {
  it("is https://wa.me/<digits>, with at most a text", () => {
    for (const ok of [CHAT, `${CHAT}?text=Hello%20Nia`]) expect(whatsappUrl(ok)).toBe(ok);
    expect(whatsappUrl(`  ${CHAT}\n`)).toBe(CHAT);
  });

  it("is refused in any other form", () => {
    for (const bad of [
      undefined,
      "",
      "12025550123",
      "http://wa.me/12025550123",
      "https://wa.me/",
      "https://wa.me/+12025550123",
      "https://wa.me/message/ABCDEF",
      "https://wa.me/12025550123/",
      "https://wa.me/12025550123#x",
      `${CHAT}?text=a&page=/trade`,
      `${CHAT}?ref=x`,
      "https://wa.me.example.com/12025550123",
      "https://wa.me@example.com/12025550123",
      "https://api.whatsapp.com/send?phone=12025550123",
      "javascript:alert(1)",
    ]) {
      expect(whatsappUrl(bad), String(bad)).toBeNull();
    }
  });

  it("is empty while the variable is unset", () => {
    expect(ORB_WHATSAPP_URL).toBeNull();
  });
});

describe("the floating button", () => {
  it("opens the chat in a new tab, with nothing added to the address", () => {
    const link = html(CHAT);
    expect(link).toContain(`<a href="${CHAT}" target="_blank" rel="noopener noreferrer" aria-label="Talk to Nia-ORB on WhatsApp"`);
    expect(link).not.toContain("<button");
  });

  it("is a closed button, and no link, while there is no chat", () => {
    expect(html(null)).toMatch(/<button[^>]*aria-label="Talk to Nia-ORB on WhatsApp"[^>]*aria-expanded="false"/);
    expect(html(null)).not.toMatch(/<a |wa\.me/);
    expect(html(null, landingPt.orb)).toContain('aria-label="Falar com a Nia-ORB no WhatsApp"');
    expect(landingEn.orb.comingSoon).toMatch(/coming soon/);
    expect(landingPt.orb.comingSoon).toMatch(/em breve/);
  });

  it("does not print", () => {
    expect(html(null)).toContain("print:hidden");
  });
});
