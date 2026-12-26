// The sky without WebGL: soft nebula and stars, drawn by the server, fixed behind the landing
// page. The WebGL scene covers it when it runs.

const WIDTH = 1600;
const HEIGHT = 1000;

/** Dots of one size as a single path: a round line cap on a zero-length line is a dot. */
function dots(count: number, seed: number, left = 0): string {
  let value = seed;
  const next = (max: number) => {
    value = (value * 16807) % 2147483647;
    return Math.round((value / 2147483647) * max);
  };
  return Array.from({ length: count }, () => `M${left + next(WIDTH - left)} ${next(HEIGHT)}h0`).join("");
}

const STARS = [
  // Faint enough for text to keep AA contrast with one of them right behind it.
  { path: dots(170, 11), size: 1.1, opacity: 0.16 },
  { path: dots(60, 23), size: 1.6, opacity: 0.17 },
  // Bright ones only at the right, where no text passes over them.
  { path: dots(18, 37, 1230), size: 2.2, opacity: 0.55 },
];

export function StaticSky() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 -z-20 h-lvh"
      style={{
        background: [
          "radial-gradient(48% 55% at 86% 20%, color-mix(in srgb, var(--color-accent-violet) 15%, transparent), transparent)",
          "radial-gradient(42% 55% at 94% 78%, color-mix(in srgb, var(--color-accent-blue) 13%, transparent), transparent)",
          "var(--color-bg-base)",
        ].join(","),
      }}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        {STARS.map(({ path, size, opacity }) => (
          <path key={size} d={path} strokeWidth={size} strokeLinecap="round" strokeOpacity={opacity} className="stroke-text-primary" />
        ))}
      </svg>
    </div>
  );
}
