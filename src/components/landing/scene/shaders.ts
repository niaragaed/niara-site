// GLSL ES 3.00. Quads come from gl_VertexID, so only the stars and the dots need buffers.
// Every color is a uniform read from the design tokens (see space-scene.ts).

const HEAD = `#version 300 es
precision highp float;
`;

// Breaks up the bands an 8-bit screen shows in very dark gradients.
const DITHER = `
float dither(vec2 p) { return (fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; }
`;

export const FULLSCREEN_VERTEX = `${HEAD}
out vec2 v_uv;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  v_uv = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Drawn once into a small texture: the noise is too slow to compute for every frame. */
export const NEBULA_FRAGMENT = `${HEAD}
in vec2 v_uv;
out vec4 color;
uniform vec3 u_blue;
uniform vec3 u_violet;
// Whole numbers: with fractions, rounding differs from cell to cell and shows as straight seams.
float hash(ivec2 p) {
  uvec2 q = uvec2(p) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u;
  return float(n >> 8) / 16777215.0;
}
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + ivec2(1, 0)), f.x), mix(hash(i + ivec2(0, 1)), hash(i + ivec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float gain = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += gain * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    gain *= 0.5;
  }
  return sum;
}
void main() {
  vec2 p = v_uv * vec2(2.6, 1.9);
  // A small bend keeps the clouds soft; a large one folds them into creases.
  vec2 q = vec2(noise(p * 1.3 + 1.7), noise(p * 1.3 + vec2(5.2, 8.3)));
  float cloud = smoothstep(0.36, 0.95, fbm(p + 0.7 * q));
  float hue = smoothstep(0.2, 0.8, noise(p * 0.9 + vec2(9.0, 3.0) + 0.4 * q));
  color = vec4(mix(u_blue, u_violet, hue) * cloud, 1.0);
}`;

export const SKY_FRAGMENT = `${HEAD}${DITHER}
in vec2 v_uv;
out vec4 color;
uniform sampler2D u_nebula;
uniform vec3 u_base;
uniform vec2 u_shift;
uniform vec2 u_window; // part of the texture on screen, in the screen's own proportions
uniform float u_gain;
uniform float u_calm; // 0 = clouds everywhere, 1 = none on the left, where the sections' text is
uniform float u_wide; // 1 = text on the left half, 0 = text across the screen
void main() {
  vec3 cloud = texture(u_nebula, (v_uv - 0.5) * u_window + 0.5 + u_shift).rgb;
  float text = mix(0.93, 1.0 - smoothstep(0.45, 0.9, v_uv.x), u_wide);
  color = vec4(u_base + cloud * u_gain * (1.0 - u_calm * text) + dither(gl_FragCoord.xy), 1.0);
}`;

export const STARS_VERTEX = `${HEAD}
layout(location = 0) in vec4 a_star; // x, y in -1..1, depth 0 (far) .. 1 (near), brightness 0..1
uniform vec2 u_shift;   // pointer, in clip units for the nearest star
uniform float u_travel; // screens scrolled
uniform float u_pixel;
uniform vec4 u_quiet[2]; // boxes with text, clip units: center, half size
uniform float u_top;    // lower edge of the header and the ticker, clip units
uniform float u_gain;
out float v_light;
void main() {
  float near = mix(0.12, 1.0, a_star.z);
  vec2 p = a_star.xy * 1.1 + u_shift * near;
  p.y = mod(p.y + u_travel * near * 0.35 + 1.1, 2.2) - 1.1;
  float quiet = 1.0;
  for (int i = 0; i < 2; i++) {
    vec2 away = abs(p - u_quiet[i].xy) / u_quiet[i].zw;
    quiet = min(quiet, smoothstep(1.0, 1.25, max(away.x, away.y)));
  }
  quiet = min(quiet, 1.0 - smoothstep(u_top - 0.12, u_top, p.y));
  v_light = mix(0.18, 1.0, a_star.w) * u_gain * mix(0.16, 1.0, quiet);
  gl_PointSize = u_pixel * mix(1.1, 2.6, a_star.w * a_star.w);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

export const STARS_FRAGMENT = `${HEAD}
in float v_light;
out vec4 color;
uniform vec3 u_white;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  color = vec4(u_white * v_light * (1.0 - smoothstep(0.25, 1.0, d)), 0.0);
}`;

export const PLANET_VERTEX = `${HEAD}
uniform vec2 u_stage;
uniform vec3 u_planet; // center and radius, CSS pixels from the top left
uniform float u_reach; // how far the light goes beyond the edge, in radii
out vec2 v_p;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  v_p = corner * (1.0 + u_reach);
  vec2 css = u_planet.xy + vec2(v_p.x, -v_p.y) * u_planet.z;
  gl_Position = vec4(css / u_stage * vec2(2, -2) + vec2(-1, 1), 0.0, 1.0);
}`;

/** The night side, seen with the sun behind it. Premultiplied: the light outside the disc is added. */
export const PLANET_FRAGMENT = `${HEAD}${DITHER}
in vec2 v_p;
out vec4 color;
uniform vec3 u_planet;
uniform vec2 u_sun;
uniform float u_rim;
uniform float u_halo;
uniform float u_pixel;
uniform float u_reach;
uniform vec3 u_base;
uniform vec3 u_surface;
uniform vec3 u_blue;
uniform vec3 u_cyan;
uniform vec3 u_white;
void main() {
  float d = length(v_p);
  float px = 1.0 / (u_planet.z * u_pixel);
  float disc = 1.0 - smoothstep(1.0 - px, 1.0 + px, d);
  float facing = max(dot(v_p / max(d, 1e-4), u_sun), 0.0);
  float lit = mix(pow(facing, 6.0), 0.42 + 0.3 * facing, u_halo) * u_rim;
  float out_px = max(d - 1.0, 0.0) * u_planet.z;
  float in_px = max(1.0 - d, 0.0) * u_planet.z;

  // The light reaches less far on a small, distant planet.
  float far = min(1.0, u_planet.z / 420.0);

  // Outside: a thin bright layer of air, then a wide soft one, then the glow of the sun itself.
  vec3 air = u_cyan * 0.55 * exp(-out_px / 5.0) + u_blue * 0.42 * exp(-out_px / (34.0 * far));
  air += u_blue * 0.2 * exp(-out_px / (150.0 * far)) * pow(facing, 30.0);
  // Inside: the light that reaches around the edge.
  vec3 body = mix(u_base * 0.55, u_surface, u_halo) + (u_blue * 0.34 * exp(-in_px / (26.0 * far)) + u_blue * 0.1 * exp(-in_px / (110.0 * far))) * lit;
  // The edge itself, white where the sun is about to rise.
  float line = exp(-pow((d - 1.0) * u_planet.z / 1.3, 2.0));
  vec3 edge = mix(u_cyan, u_white, pow(facing, 40.0)) * line * lit * (1.0 - 0.75 * u_halo);

  float fade = 1.0 - smoothstep(1.0 + u_reach * 0.4, 1.0 + u_reach, d);
  color = vec4(body * disc + air * lit * (1.0 - disc) * fade + edge + dither(gl_FragCoord.xy) * disc, disc);
}`;

/** Country dots: one flat disc per dot, lying on the sphere, so it narrows toward the edge. */
export const DOTS_VERTEX = `${HEAD}
layout(location = 0) in vec3 a_position; // unit vector, see src/lib/globe/dots.ts
layout(location = 1) in float a_level;   // 0..4
uniform vec2 u_stage;
uniform vec3 u_planet;
uniform vec2 u_turn; // yaw, tilt
uniform float u_dots;
out vec2 v_corner;
out float v_alpha;
out float v_level;
void main() {
  float cy = cos(u_turn.x), sy = sin(u_turn.x), ct = cos(u_turn.y), st = sin(u_turn.y);
  float z = a_position.z * cy - a_position.x * sy;
  vec3 n = vec3(a_position.x * cy + a_position.z * sy, a_position.y * ct - z * st, a_position.y * st + z * ct);
  if (n.z < 0.03) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // far side
    return;
  }
  v_level = a_level / 4.0;
  v_alpha = u_dots * smoothstep(0.03, 0.3, n.z);
  v_corner = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * (v_level > 0.0 ? 2.4 : 1.25);
  vec2 outward = length(n.xy) > 1e-4 ? normalize(n.xy) : vec2(1, 0);
  float size = min(u_planet.z * 0.0052, 3.2) * (1.0 + 0.7 * v_level);
  vec2 offset = (outward * v_corner.x * n.z + vec2(-outward.y, outward.x) * v_corner.y) * size;
  vec2 css = u_planet.xy + (n.xy * u_planet.z + offset) * vec2(1, -1);
  gl_Position = vec4(css / u_stage * vec2(2, -2) + vec2(-1, 1), 0.0, 1.0);
}`;

/** Level 0 is the same neutral gray for every country. From level 1 up: white, brighter, with a glow. */
export const DOTS_FRAGMENT = `${HEAD}
in vec2 v_corner;
in float v_alpha;
in float v_level;
out vec4 color;
uniform vec3 u_neutral;
uniform vec3 u_white;
void main() {
  float d = length(v_corner);
  float soft = max(fwidth(d), 0.05);
  float disc = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, d);
  if (v_level > 0.0) {
    float glow = v_level * 0.5 * exp(-d * 1.6) * (1.0 - smoothstep(1.0, 2.4, d));
    float light = max(disc * mix(0.7, 1.0, v_level), glow) * v_alpha;
    color = vec4(u_white * light, light);
  } else {
    float light = disc * 0.62 * v_alpha;
    color = vec4(u_neutral * light, light);
  }
}`;
