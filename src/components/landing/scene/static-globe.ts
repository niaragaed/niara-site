// The globe without WebGL: the same dots and the same levels, drawn once on a 2D canvas.
import type { GlobeDots } from "@/lib/globe/dots";
import { GLOBE_TILT, GLOBE_YAW } from "./choreography";

const MAX_PIXEL_RATIO = 2;

/** Draws a still globe that fills `canvas`. Call it again after a resize. */
export function drawStaticGlobe(canvas: HTMLCanvasElement, dots: GlobeDots, levels: Uint8Array) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const size = Math.round(canvas.clientWidth * ratio);
  if (size === 0) return;
  canvas.width = size;
  canvas.height = size;

  const tokens = getComputedStyle(document.documentElement);
  const token = (name: string) => tokens.getPropertyValue(name).trim();
  const middle = size / 2;
  // Room for the glow around the disc.
  const radius = middle * 0.94;

  const glow = context.createRadialGradient(middle, middle, radius * 0.9, middle, middle, middle);
  // The tokens are #rrggbb: two more digits set the opacity.
  glow.addColorStop(0, `${token("--color-accent-blue")}60`);
  glow.addColorStop(1, `${token("--color-accent-blue")}00`);
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
  context.fillStyle = token("--color-bg-surface");
  context.beginPath();
  context.arc(middle, middle, radius, 0, Math.PI * 2);
  context.fill();

  const [sinYaw, cosYaw] = [Math.sin(GLOBE_YAW), Math.cos(GLOBE_YAW)];
  const [sinTilt, cosTilt] = [Math.sin(GLOBE_TILT), Math.cos(GLOBE_TILT)];
  const neutral = token("--color-text-secondary");
  const white = token("--color-text-primary");
  for (let i = 0; i < levels.length; i++) {
    const [x0, y0, z0] = dots.positions.subarray(i * 3, i * 3 + 3);
    const x = x0 * cosYaw + z0 * sinYaw;
    const z1 = z0 * cosYaw - x0 * sinYaw;
    const y = y0 * cosTilt - z1 * sinTilt;
    const z = y0 * sinTilt + z1 * cosTilt;
    if (z < 0.05) continue;
    const level = levels[i] / 4;
    context.fillStyle = level > 0 ? white : neutral;
    context.globalAlpha = Math.min(1, z * 3) * (level > 0 ? 0.7 + 0.3 * level : 0.62);
    context.beginPath();
    context.arc(middle + x * radius, middle - y * radius, radius * 0.0048 * (1 + level), 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}
