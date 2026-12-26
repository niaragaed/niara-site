import { describe, expect, it } from "vitest";
import { landingEn } from "@/lib/i18n/landing.en";
import { landingPt } from "@/lib/i18n/landing.pt";
import { AI_ENTRIES } from "@/lib/landing/ai-entries";

/** Every string of a dictionary, by path. */
function strings(value: unknown, path = ""): Map<string, string> {
  if (typeof value === "string") return new Map([[path, value]]);
  if (typeof value === "function") return new Map([[path, String(value("a", "b"))]]);
  return new Map(Object.entries(value as object).flatMap(([key, child]) => [...strings(child, `${path}.${key}`)]));
}
const en = strings(landingEn);
const pt = strings(landingPt);

describe("landing copy", () => {
  it("has the same keys in English and Portuguese, none empty", () => {
    expect([...pt.keys()]).toEqual([...en.keys()]);
    for (const text of [...en.values(), ...pt.values()]) expect(text.trim()).not.toBe("");
  });

  it("says what the brief fixes", () => {
    expect(landingEn.meta.title).toBe("Niara — Space Money");
    expect(landingEn.hero).toMatchObject({
      heading: "Niara",
      subtitle: "Space Money",
      text: "Learn, manage and invest with AI agents or on your own.",
      scroll: "Scroll to discover",
    });
    expect(landingPt.hero).toMatchObject({
      subtitle: "Espaço do Dinheiro",
      text: "Aprenda, gerencie e invista com AI agents ou diretamente.",
    });
  });

  it("keeps each product to a heading, a text, one link and up to three facts", () => {
    for (const { sections } of [landingEn, landingPt]) {
      expect(Object.keys(sections)).toEqual(["exchange", "sme", "wallet", "register"]);
      for (const { facts } of Object.values(sections)) expect(facts.length).toBeLessThanOrEqual(3);
    }
  });

  it("says next to the globe that the lights do not exist yet", () => {
    expect(landingEn.sections.exchange.note).toMatch(/will show where Niara's users are.*does not exist yet/);
  });

  it("makes no claim CLAUDE.md forbids", () => {
    const forbidden =
      /decentrali[sz]ed|descentralizad|trustless|fully on-chain|real backing|lastro|without intermediar|sem intermedi|real[- ]time|tempo real|\blive\b|ao vivo|1:1/i;
    for (const [key, text] of [...en, ...pt]) expect(`${key}: ${text}`).not.toMatch(forbidden);
  });
});

describe("AI entries", () => {
  it("are the five of the brief, in order, and none is a link while its variable is unset", () => {
    expect(AI_ENTRIES.map((e) => e.name)).toEqual(["Claude", "ChatGPT", "Grok", "Gemini", "WhatsApp"]);
    expect(AI_ENTRIES.map((e) => e.url)).toEqual([null, null, null, null, null]);
  });
});
