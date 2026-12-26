import { describe, expect, it } from "vitest";
import dotFile from "@/lib/globe/country-dots.json";
import { COUNTRY_LEVELS, dotLevels } from "@/lib/globe/country-levels";
import { decodeDots } from "@/lib/globe/dots";
import { COUNTRIES } from "@/lib/countries";

const dots = decodeDots(dotFile);

/** Mean direction of a country's dots, as latitude and longitude. */
function center(country: string) {
  const sum = [0, 0, 0];
  dots.countries.forEach((c, i) => {
    if (c === country) for (let k = 0; k < 3; k++) sum[k] += dots.positions[i * 3 + k];
  });
  const deg = 180 / Math.PI;
  return { lat: Math.atan2(sum[1], Math.hypot(sum[0], sum[2])) * deg, lng: Math.atan2(sum[0], sum[2]) * deg };
}

describe("globe dots", () => {
  it("are points on the sphere, each with an ISO country", () => {
    expect(dots.positions.length).toBe(dots.countries.length * 3);
    expect(dots.countries.length).toBeGreaterThan(8000);
    for (let i = 0; i < dots.countries.length; i++) {
      expect(dots.countries[i]).toMatch(/^[A-Z]{2}$/);
      expect(Math.hypot(...dots.positions.subarray(i * 3, i * 3 + 3))).toBeCloseTo(1, 5);
    }
  });

  it.each([
    ["BR", -10, -53],
    ["IN", 22, 79],
    ["AU", -25, 134],
    ["JP", 37, 138],
    ["EG", 26, 30],
  ])("%s is where it is on the Earth", (country, lat, lng) => {
    const c = center(country);
    expect(Math.abs(c.lat - lat)).toBeLessThan(4);
    expect(Math.abs(c.lng - lng)).toBeLessThan(4);
  });

  it("give every country of the KYC form at least one dot", () => {
    const drawn = new Set(dots.countries);
    expect(COUNTRIES.map((c) => c.code).filter((code) => !drawn.has(code))).toEqual([]);
  });
});

describe("country levels", () => {
  const neutral = new Uint8Array(3);

  it("are empty today, so every dot has the same neutral level", () => {
    expect(COUNTRY_LEVELS).toEqual([]);
    expect(new Set(dotLevels(dots.countries, COUNTRY_LEVELS))).toEqual(new Set([0]));
  });

  it("light only the dots of the country they name", () => {
    expect([...dotLevels(["BR", "US", "BR"], [{ country: "BR", level: 3 }])]).toEqual([3, 0, 3]);
  });

  it.each([
    ["a raw count", { country: "BR", level: 2, count: 41 }],
    ["a city", { country: "BR", level: 2, city: "Recife" }],
    ["a level outside 0..4", { country: "BR", level: 5 }],
    ["a fractional level", { country: "BR", level: 1.5 }],
    ["a country name", { country: "Brazil", level: 2 }],
    ["nothing", null],
  ])("refuse the whole input when an entry has %s", (_, bad) => {
    expect(dotLevels(["BR", "US", "BR"], [{ country: "US", level: 1 }, bad])).toEqual(neutral);
  });
});
