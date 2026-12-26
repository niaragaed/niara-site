// Where the planet is for a given scroll position. Pure functions, in CSS pixels from the
// top left of the viewport. One planet goes through the whole page: each section has a place
// for it, and scrolling from one section to the next moves it between the two places.

export interface Planet {
  x: number;
  y: number;
  radius: number;
  /** Unit vector to the light behind the planet, y up. */
  sun: readonly [number, number];
  /** Strength of the lit edge, 0..1. */
  rim: number;
  /** 0 = lit from the sun's side only, 1 = an even glow all around, as on a globe. */
  halo: number;
  /** Visibility of the country dots, 0..1. */
  dots: number;
}

export interface Stage {
  width: number;
  height: number;
}

/** A section's box now, and the box of its `data-scene-slot` element if it has one. */
export interface Place {
  name: string;
  top: number;
  height: number;
  slot: { x: number; y: number; width: number; height: number } | null;
}

export const smoothstep = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const unit = (x: number, y: number): [number, number] => {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
};

/**
 * The hero's planet: only the top of its edge is on screen, and its highest point is the top
 * of the hero's slot. HeroHorizon.tsx draws the same circle in CSS; keep the two equal.
 */
export const HORIZON_SCALE = 1.1;

/** Resting view of the globe, in radians: Atlantic in the middle, seen from a little north. */
export const GLOBE_YAW = 0.55;
export const GLOBE_TILT = 0.32;

/** Below this width the text takes the whole line, so planets stay out of its way. */
export const WIDE = 1024;

export function planetIn(place: Place, stage: Stage): Planet {
  const slot = place.slot ?? { x: 0, y: place.top, width: stage.width, height: place.height };
  const wide = stage.width >= WIDE;
  const long = Math.max(stage.width, stage.height);
  const bottom = place.top + place.height;
  switch (place.name) {
    // The whole Earth, inside the slot beside the text, with room for its glow.
    case "exchange":
      return {
        x: slot.x + slot.width / 2,
        y: slot.y + slot.height / 2,
        radius: Math.min(slot.width, slot.height) * 0.47,
        sun: unit(-0.5, 1),
        rim: 0.8,
        halo: 1,
        dots: 1,
      };
    // The camera moves on: the edge of the planet to the right of the text...
    case "sme":
      return wide
        ? { x: stage.width * 1.32, y: place.top + place.height * 0.62, radius: stage.width * 0.72, sun: unit(-1, 0.45), rim: 0.8, halo: 0, dots: 0 }
        : { x: stage.width * 0.8, y: bottom + long * 0.9, radius: long * 0.9 + 56, sun: unit(-0.3, 1), rim: 0.6, halo: 0, dots: 0 };
    // ...a small and distant one...
    case "wallet":
      return wide
        ? { x: stage.width * 0.79, y: place.top + place.height * 0.46, radius: stage.width * 0.075, sun: unit(0.8, 0.6), rim: 1, halo: 0, dots: 0 }
        : { x: stage.width * 0.84, y: place.top + 64 + stage.width * 0.08, radius: stage.width * 0.072, sun: unit(0.8, 0.6), rim: 1, halo: 0, dots: 0 };
    // ...and the horizon again, below the last text.
    case "register":
      return { x: stage.width * (wide ? 0.72 : 0.5), y: bottom - 56 + long * 1.5, radius: long * 1.5, sun: unit(0.12, 1), rim: 0.9, halo: 0, dots: 0 };
    default: {
      const radius = HORIZON_SCALE * long;
      return { x: stage.width / 2, y: slot.y + radius, radius, sun: unit(0.28, 1), rim: 1, halo: 0, dots: 0 };
    }
  }
}

export function between(a: Planet, b: Planet, t: number): Planet {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    // Even steps in scale, not in pixels: a huge planet would otherwise shrink all at the end.
    radius: Math.exp(lerp(Math.log(a.radius), Math.log(b.radius), t)),
    sun: unit(lerp(a.sun[0], b.sun[0], t), lerp(a.sun[1], b.sun[1], t)),
    rim: lerp(a.rim, b.rim, t),
    halo: lerp(a.halo, b.halo, t),
    dots: lerp(a.dots, b.dots, t),
  };
}

const onStage = (p: Planet, stage: Stage) =>
  p.y + p.radius > 0 && p.y - p.radius < stage.height && p.x + p.radius > 0 && p.x - p.radius < stage.width;

/**
 * The planets to draw. Normally one, on its way from a section to the next while the next one
 * enters from the bottom. With reduced motion nothing travels: every planet stays in its own
 * section, like a picture on the page, so two can be on screen at once.
 */
export function planetsAt(places: readonly Place[], stage: Stage, reducedMotion: boolean): Planet[] {
  if (places.length === 0) return [];
  if (reducedMotion) return places.map((p) => planetIn(p, stage)).filter((p) => onStage(p, stage));
  let next = places.findIndex((p, i) => i > 0 && p.top > 0);
  if (next === -1) next = places.length;
  const from = planetIn(places[next - 1], stage);
  if (next === places.length) return [from].filter((p) => onStage(p, stage));
  const t = smoothstep(1 - places[next].top / stage.height);
  return [between(from, planetIn(places[next], stage), t)].filter((p) => onStage(p, stage));
}
