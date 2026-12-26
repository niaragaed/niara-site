// Writes src/lib/globe/country-dots.json: the dots of the landing page's globe, each one
// tagged with its country.
//
//   node scripts/generate-globe-dots.mjs [ne_50m_admin_0_countries.geojson]
//
// Source: Natural Earth 1:50m "Admin 0 – Countries", public domain
// (https://www.naturalearthdata.com/about/terms-of-use/). Without an argument the file is
// downloaded from the pinned tag; either way its SHA-256 must match.
//
// The dots are the points of a Fibonacci lattice (evenly spaced on the sphere) that fall on
// land. The JSON holds only their lattice indices, so src/lib/globe/dots.ts must use the same
// formula to turn an index into a position.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const TAG = "v5.1.2";
const SOURCE = `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/${TAG}/geojson/ne_50m_admin_0_countries.geojson`;
const SHA256 = "3e458fc036ad0a66411f2c1e6cac49c5d7bfb81cb1123bc513b22511a2b7fdeb";
const OUTPUT = new URL("../src/lib/globe/country-dots.json", import.meta.url);

/** Points on the whole sphere, sea included. More points = finer coastlines and a larger file. */
const LATTICE = 32000;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DEG = Math.PI / 180;

// Areas without an ISO 3166 code of their own in Natural Earth, under the ISO country they
// belong to in the UN's list. Areas that match nothing here get no dots.
const ISO_PARENT = { "N. Cyprus": "CY", Somaliland: "SO" };

const file = process.argv[2];
const bytes = file ? readFileSync(file) : Buffer.from(await (await fetch(SOURCE)).arrayBuffer());
const digest = createHash("sha256").update(bytes).digest("hex");
if (digest !== SHA256) throw new Error(`unexpected file: SHA-256 ${digest}`);

const isoOf = ({ NAME, ISO_A2, ISO_A2_EH }) =>
  [ISO_A2, ISO_A2_EH, ISO_PARENT[NAME]].find((code) => /^[A-Z]{2}$/.test(code ?? "")) ?? null;

const areas = [];
for (const { properties, geometry } of JSON.parse(bytes).features) {
  const iso = isoOf(properties);
  if (!iso) {
    console.log(`no dots for ${properties.NAME}: no ISO country`);
    continue;
  }
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const rings of polygons) {
    const lngs = rings[0].map((p) => p[0]);
    const lats = rings[0].map((p) => p[1]);
    areas.push({ iso, rings, west: Math.min(...lngs), east: Math.max(...lngs), south: Math.min(...lats), north: Math.max(...lats) });
  }
}

/** Even-odd rule over every ring, so holes (Lesotho in South Africa) are left out. */
function contains(rings, lng, lat) {
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

const points = Array.from({ length: LATTICE }, (_, i) => {
  const lat = Math.asin(1 - (2 * (i + 0.5)) / LATTICE) / DEG;
  const lng = ((((i * GOLDEN_ANGLE) / DEG + 180) % 360) + 360) % 360 - 180;
  return { lat, lng };
});

const owner = points.map(({ lat, lng }) => {
  const area = areas.find(
    (a) => lng >= a.west && lng <= a.east && lat >= a.south && lat <= a.north && contains(a.rings, lng, lat),
  );
  return area?.iso ?? null;
});

// Countries smaller than the spacing of the lattice (Singapore, Malta, most island states)
// still need a dot to light up one day: they take the nearest point, at sea or in a neighbour
// that keeps at least two dots.
const count = new Map();
for (const iso of owner) if (iso) count.set(iso, (count.get(iso) ?? 0) + 1);
const missing = new Map();
for (const { iso, west, east, south, north, rings } of areas) {
  if (count.has(iso)) continue;
  const size = (east - west) * (north - south);
  if (size > (missing.get(iso)?.size ?? -1)) {
    const ring = rings[0].slice(1);
    const mean = (axis) => ring.reduce((sum, p) => sum + p[axis], 0) / ring.length;
    missing.set(iso, { size, lng: mean(0), lat: mean(1) });
  }
}
const vector = ({ lat, lng }) => [
  Math.cos(lat * DEG) * Math.sin(lng * DEG),
  Math.sin(lat * DEG),
  Math.cos(lat * DEG) * Math.cos(lng * DEG),
];
const vectors = points.map(vector);
for (const [iso, place] of missing) {
  const v = vector(place);
  let best = -1;
  let bestDot = -2;
  vectors.forEach((p, i) => {
    const near = p[0] * v[0] + p[1] * v[1] + p[2] * v[2];
    if (near > bestDot && (owner[i] === null || count.get(owner[i]) > 2)) [best, bestDot] = [i, near];
  });
  if (owner[best]) count.set(owner[best], count.get(owner[best]) - 1);
  owner[best] = iso;
  count.set(iso, 1);
}

const indices = {};
for (const iso of [...count.keys()].sort()) indices[iso] = [];
owner.forEach((iso, i) => iso && indices[iso].push(i));
// First index, then the step to each next one: smaller, and it compresses better.
const countries = Object.entries(indices).map(
  ([iso, list]) => `    "${iso}": [${list.map((i, k) => (k === 0 ? i : i - list[k - 1])).join(",")}]`,
);
writeFileSync(
  OUTPUT,
  `{
  "source": "Natural Earth ${TAG}, ne_50m_admin_0_countries, public domain. Written by scripts/generate-globe-dots.mjs: do not edit.",
  "lattice": ${LATTICE},
  "countries": {
${countries.join(",\n")}
  }
}
`,
);
console.log(`${owner.filter(Boolean).length} dots in ${countries.length} countries (${missing.size} of them smaller than the lattice)`);
