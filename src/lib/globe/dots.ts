// The globe's dots, decoded from the file scripts/generate-globe-dots.mjs writes.

export interface DotFile {
  /** Points of the whole Fibonacci lattice, sea included. */
  lattice: number;
  /** ISO 3166-1 alpha-2 → lattice indices: the first one, then the step to each next one. */
  countries: Record<string, number[]>;
}

export interface GlobeDots {
  /** Unit vectors, x y z per dot: x to the east, y to the north, z to latitude 0, longitude 0. */
  positions: Float32Array;
  /** The country of each dot, in the same order. */
  countries: string[];
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function decodeDots({ lattice, countries }: DotFile): GlobeDots {
  const positions: number[] = [];
  const owners: string[] = [];
  for (const [country, steps] of Object.entries(countries)) {
    let i = 0;
    for (const step of steps) {
      i += step;
      const y = 1 - (2 * (i + 0.5)) / lattice;
      const ring = Math.sqrt(1 - y * y);
      const lng = i * GOLDEN_ANGLE;
      positions.push(ring * Math.sin(lng), y, ring * Math.cos(lng));
      owners.push(country);
    }
  }
  return { positions: new Float32Array(positions), countries: owners };
}
