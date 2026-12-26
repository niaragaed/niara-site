import { describe, expect, it } from "vitest";
import { between, planetIn, planetsAt, type Place } from "@/components/landing/scene/choreography";

const stage = { width: 1000, height: 800 };
/** The page scrolled down by `scroll`: a hero and a second section, one screen each. */
const page = (scroll: number): Place[] => [
  { name: "hero", top: -scroll, height: 800, slot: { x: 0, y: 620 - scroll, width: 1000, height: 180 } },
  { name: "hero", top: 800 - scroll, height: 800, slot: { x: 0, y: 1500 - scroll, width: 1000, height: 100 } },
];

describe("landing choreography", () => {
  it("puts the top of the hero's planet on the slot, so its bright edge stays off the text", () => {
    const [planet] = planetsAt(page(0), stage, false);
    expect(planet.y - planet.radius).toBeCloseTo(620);
    expect(planet.x).toBe(500);
  });

  it("moves one planet from section to section, without jumps", () => {
    let previous = planetsAt(page(0), stage, false)[0];
    for (let scroll = 10; scroll <= 800; scroll += 10) {
      const planets = planetsAt(page(scroll), stage, false);
      expect(planets).toHaveLength(1);
      expect(Math.abs(planets[0].y - previous.y)).toBeLessThan(60);
      previous = planets[0];
    }
    expect(previous.y).toBeCloseTo(planetIn(page(800)[1], stage).y);
  });

  it("with reduced motion, only moves planets together with their section", () => {
    const before = planetIn(page(0)[0], stage);
    const after = planetsAt(page(300), stage, true);
    expect(after[0]).toEqual({ ...before, y: before.y - 300 });
  });

  it("draws nothing when there is no section", () => {
    expect(planetsAt([], stage, false)).toEqual([]);
  });

  it("puts the globe in its slot, with room for the glow, and shows its dots", () => {
    const slot = { x: 560, y: 200, width: 400, height: 400 };
    const globe = planetIn({ name: "exchange", top: 0, height: 800, slot }, stage);
    expect([globe.x, globe.y]).toEqual([760, 400]);
    expect(globe.radius).toBeLessThan(200);
    expect(globe.dots).toBe(1);
  });

  it("changes scale evenly", () => {
    const a = { x: 0, y: 0, radius: 100, sun: [0, 1], rim: 1, halo: 0, dots: 0 } as const;
    expect(between(a, { ...a, radius: 10000 }, 0.5).radius).toBeCloseTo(1000);
  });
});
