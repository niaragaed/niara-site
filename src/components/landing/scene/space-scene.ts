// The landing page's 3D scene in plain WebGL2: no 3D library. It only knows how to draw one
// frame; run.ts decides when. Null means "no WebGL2 here", and the static sky stays.
import type { GlobeDots } from "@/lib/globe/dots";
import { GLOBE_TILT, WIDE, type Planet, type Stage } from "./choreography";
import * as glsl from "./shaders";

export interface Frame {
  stage: Stage;
  planets: readonly Planet[];
  /** Rotation of the globe around its axis, radians. */
  yaw: number;
  /** Pointer position, -0.5..0.5 from the middle of the viewport. */
  pointer: readonly [number, number];
  /** Screens scrolled from the top. */
  travel: number;
  /** Reduced motion: the sky stays where it is. */
  still: boolean;
  /** Boxes of the texts the stars must stay faint behind: two at most. */
  quiet: readonly { x: number; y: number; width: number; height: number }[];
  /** The same for the header and the ticker: everything above this height. */
  clear: number;
}

export interface SpaceScene {
  draw: (frame: Frame) => void;
  destroy: () => void;
}

/** Enough for sharp edges; phones report 3 and would draw four times the pixels for nothing. */
const MAX_PIXEL_RATIO = 1.5;
const NEBULA_SIZE = 384;
/** The clouds are drawn for this width to height, about a laptop's. */
const NEBULA_ASPECT = 1.4;
const STARS_PER_MEGAPIXEL = 1100;
const MAX_STARS = 2400;
/** Added to the width and the height of a quiet box, CSS pixels. */
const QUIET_MARGIN = 24;

/** Gives the browser a chance to handle input between the steps of the setup. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

type Program = { use: () => void; at: (name: string) => WebGLUniformLocation | null };

/** Compiles everything at once and waits without blocking the page, where the browser allows it. */
async function buildPrograms<K extends string>(
  gl: WebGL2RenderingContext,
  sources: Record<K, readonly [vertex: string, fragment: string]>,
): Promise<{ programs: Record<K, Program>; handles: WebGLProgram[] } | null> {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const linked = (Object.entries(sources) as [K, readonly [string, string]][]).map(([name, pair]) => {
    const program = gl.createProgram();
    pair.forEach((source, i) => {
      const shader = gl.createShader(i === 0 ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader); // freed together with the program
    });
    gl.linkProgram(program);
    return [name, program] as const;
  });

  const out = {} as Record<K, Program>;
  for (const [name, program] of linked) {
    do await pause();
    while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) console.error(`landing scene, ${name}: ${gl.getProgramInfoLog(program) ?? "link failed"}`);
      linked.forEach(([, p]) => gl.deleteProgram(p));
      return null;
    }
    const cache = new Map<string, WebGLUniformLocation | null>();
    out[name] = {
      use: () => gl.useProgram(program),
      at: (uniform) => {
        if (!cache.has(uniform)) cache.set(uniform, gl.getUniformLocation(program, uniform));
        return cache.get(uniform) ?? null;
      },
    };
  }
  return { programs: out, handles: linked.map(([, p]) => p) };
}

/** A design token (#rrggbb) as 0..1 channels. */
function token(name: string): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** The same sky on every visit. */
function starField(count: number): Float32Array {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const stars = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Many faint far stars, few bright near ones.
    stars.set([random() * 2 - 1, random() * 2 - 1, random() ** 2, random() ** 4], i * 4);
  }
  return stars;
}

/** `levels`: the light of each dot, from `dotLevels`. */
export async function createSpaceScene(
  canvas: HTMLCanvasElement,
  dots: GlobeDots,
  levels: Uint8Array,
): Promise<SpaceScene | null> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  await pause();

  const built = await buildPrograms(gl, {
    nebula: [glsl.FULLSCREEN_VERTEX, glsl.NEBULA_FRAGMENT],
    sky: [glsl.FULLSCREEN_VERTEX, glsl.SKY_FRAGMENT],
    stars: [glsl.STARS_VERTEX, glsl.STARS_FRAGMENT],
    planet: [glsl.PLANET_VERTEX, glsl.PLANET_FRAGMENT],
    dots: [glsl.DOTS_VERTEX, glsl.DOTS_FRAGMENT],
  });
  if (!built) return null;
  const { programs, handles } = built;

  const colors = {
    base: token("--color-bg-base"),
    surface: token("--color-bg-surface"),
    blue: token("--color-accent-blue"),
    violet: token("--color-accent-violet"),
    cyan: token("--color-accent-cyan"),
    white: token("--color-text-primary"),
    neutral: token("--color-text-secondary"),
  };

  const quad = gl.createVertexArray();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NEBULA_SIZE, NEBULA_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, NEBULA_SIZE, NEBULA_SIZE);
  gl.bindVertexArray(quad);
  programs.nebula.use();
  gl.uniform3fv(programs.nebula.at("u_blue"), colors.blue);
  gl.uniform3fv(programs.nebula.at("u_violet"), colors.violet);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  await pause();

  const starArray = gl.createVertexArray();
  const starBuffer = gl.createBuffer();
  gl.bindVertexArray(starArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, starBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, starField(MAX_STARS), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  const dotArray = gl.createVertexArray();
  const dotBuffer = gl.createBuffer();
  const levelBuffer = gl.createBuffer();
  gl.bindVertexArray(dotArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, dotBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, dots.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(0, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, levelBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, levels, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.UNSIGNED_BYTE, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);

  function draw({ stage, planets, yaw, pointer, travel, still, quiet, clear }: Frame) {
    if (!gl || gl.isContextLost()) return;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.max(1, Math.round(stage.width * ratio));
    const height = Math.max(1, Math.round(stage.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const drift = still ? 0 : travel;
    /** 0 on the hero, 1 from the first section on, where text scrolls over the sky. */
    const below = Math.min(1, Math.max(0, travel));

    gl.viewport(0, 0, width, height);
    gl.disable(gl.BLEND);

    gl.bindVertexArray(quad);
    programs.sky.use();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform3fv(programs.sky.at("u_base"), colors.base);
    gl.uniform2f(programs.sky.at("u_shift"), pointer[0] * -0.012, pointer[1] * 0.012 - drift * 0.035);
    const aspect = width / height / NEBULA_ASPECT;
    gl.uniform2f(programs.sky.at("u_window"), 0.8 * Math.min(1, aspect), 0.8 * Math.min(1, 1 / aspect));
    gl.uniform1f(programs.sky.at("u_gain"), 0.24);
    gl.uniform1f(programs.sky.at("u_calm"), below);
    gl.uniform1f(programs.sky.at("u_wide"), stage.width >= WIDE ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindVertexArray(starArray);
    programs.stars.use();
    gl.uniform2f(programs.stars.at("u_shift"), pointer[0] * -0.05, pointer[1] * 0.05);
    gl.uniform1f(programs.stars.at("u_travel"), drift);
    gl.uniform1f(programs.stars.at("u_pixel"), ratio);
    gl.uniform3fv(programs.stars.at("u_white"), colors.white);
    gl.uniform1f(programs.stars.at("u_gain"), 1 - 0.62 * below);
    // A box that is not there is far off the screen.
    const boxes = new Float32Array([9, 9, 1, 1, 9, 9, 1, 1]);
    quiet.slice(0, 2).forEach((box, i) => {
      const x = ((box.x + box.width / 2) / stage.width) * 2 - 1;
      const y = 1 - ((box.y + box.height / 2) / stage.height) * 2;
      boxes.set([x, y, (box.width + QUIET_MARGIN) / stage.width, (box.height + QUIET_MARGIN) / stage.height], i * 4);
    });
    gl.uniform4fv(programs.stars.at("u_quiet"), boxes);
    gl.uniform1f(programs.stars.at("u_top"), 1 - (clear / stage.height) * 2);
    const count = Math.min(MAX_STARS, Math.round((stage.width * stage.height * STARS_PER_MEGAPIXEL) / 1e6));
    gl.drawArrays(gl.POINTS, 0, count);

    for (const planet of planets) {
      const reach = Math.max(0.12, 420 / planet.radius);
      gl.bindVertexArray(quad);
      programs.planet.use();
      gl.uniform2f(programs.planet.at("u_stage"), stage.width, stage.height);
      gl.uniform3f(programs.planet.at("u_planet"), planet.x, planet.y, planet.radius);
      gl.uniform1f(programs.planet.at("u_reach"), reach);
      gl.uniform2f(programs.planet.at("u_sun"), planet.sun[0], planet.sun[1]);
      gl.uniform1f(programs.planet.at("u_rim"), planet.rim);
      gl.uniform1f(programs.planet.at("u_halo"), planet.halo);
      gl.uniform1f(programs.planet.at("u_pixel"), ratio);
      gl.uniform3fv(programs.planet.at("u_base"), colors.base);
      gl.uniform3fv(programs.planet.at("u_surface"), colors.surface);
      gl.uniform3fv(programs.planet.at("u_blue"), colors.blue);
      gl.uniform3fv(programs.planet.at("u_cyan"), colors.cyan);
      gl.uniform3fv(programs.planet.at("u_white"), colors.white);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (planet.dots < 0.01) continue;
      gl.bindVertexArray(dotArray);
      programs.dots.use();
      gl.uniform2f(programs.dots.at("u_stage"), stage.width, stage.height);
      gl.uniform3f(programs.dots.at("u_planet"), planet.x, planet.y, planet.radius);
      gl.uniform2f(programs.dots.at("u_turn"), yaw, GLOBE_TILT);
      gl.uniform1f(programs.dots.at("u_dots"), planet.dots);
      gl.uniform3fv(programs.dots.at("u_neutral"), colors.neutral);
      gl.uniform3fv(programs.dots.at("u_white"), colors.white);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, levels.length);
    }
  }

  return {
    draw,
    destroy() {
      gl.deleteTexture(texture);
      [starBuffer, dotBuffer, levelBuffer].forEach((buffer) => gl.deleteBuffer(buffer));
      [quad, starArray, dotArray].forEach((array) => gl.deleteVertexArray(array));
      handles.forEach((program) => gl.deleteProgram(program));
      // Frees the GPU memory now instead of at the next garbage collection.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
