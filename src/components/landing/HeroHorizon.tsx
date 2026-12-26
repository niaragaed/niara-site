import { HORIZON_SCALE } from "./scene/choreography";

// The radius of `planetIn` in scene/choreography.ts, in CSS units.
const RADIUS = `max(${HORIZON_SCALE * 100}vw, ${HORIZON_SCALE * 100}lvh)`;
/** Room above the planet's edge for its light. */
const AIR = "8rem";

const light = (color: string, percent: number) => `color-mix(in srgb, var(--color-accent-${color}) ${percent}%, transparent)`;

/**
 * The hero's planet without WebGL: the same circle as the scene draws, its highest point on
 * the top edge of the parent.
 */
export function HeroHorizon() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-20 aspect-square -translate-x-1/2 rounded-full"
        style={{ width: `calc(2 * ${RADIUS})`, background: "color-mix(in srgb, var(--color-bg-base) 55%, black)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-20"
        style={{
          top: `calc(-1 * ${AIR})`,
          background: `radial-gradient(circle at 50% calc(${AIR} + ${RADIUS}), ${[
            `transparent calc(${RADIUS} - 5rem)`,
            `${light("blue", 32)} calc(${RADIUS} - 1px)`,
            `color-mix(in srgb, var(--color-accent-cyan) 45%, var(--color-text-primary)) ${RADIUS}`,
            `${light("cyan", 40)} calc(${RADIUS} + 3px)`,
            `${light("blue", 26)} calc(${RADIUS} + 1.25rem)`,
            `transparent calc(${RADIUS} + ${AIR})`,
          ].join(", ")})`,
          // The sun is behind the planet, right of the middle: the light fades to the sides.
          maskImage: "radial-gradient(48% 110% at 58% 45%, black 20%, transparent)",
        }}
      />
    </>
  );
}
