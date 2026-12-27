// Runs the scene: watches scroll, pointer, size and visibility, and draws a frame only when
// one of them changed or while the globe turns on screen. Nothing is drawn while the page is
// still, hidden or scrolled past the landing sections.
import dotFile from "@/lib/globe/country-dots.json";
import { COUNTRY_LEVELS, dotLevels } from "@/lib/globe/country-levels";
import { decodeDots } from "@/lib/globe/dots";
import { isMotionPaused, onMotionChange } from "@/lib/landing/motion";
import { GLOBE_YAW, planetsAt, type Place } from "./choreography";
import { createSpaceScene, type SpaceScene } from "./space-scene";
import { drawStaticGlobe } from "./static-globe";

/** Height of the site's fixed header, in CSS pixels. */
const HEADER = 68;
/** Smaller than this, a movement cannot be seen: stop. */
const SETTLED = 0.0005;
/** Radians per millisecond: one turn in about two and a half minutes. */
const SPIN = 0.00004;
/** The globe turns once it is mostly formed, not while it is still the hero's horizon. */
const SPIN_FROM = 0.6;
/** Average frame above this many milliseconds: the device draws in software. Stop turning. */
const TOO_SLOW = 50;

/**
 * Draws behind `root` (the element around the sections) into a canvas it adds to `host`.
 * Returns a function that undoes everything.
 */
export function runScene(host: HTMLElement, root: HTMLElement): () => void {
  const canvas = document.createElement("canvas");
  canvas.className = "h-full w-full opacity-0 transition-opacity duration-1000 motion-reduce:transition-none";
  const listeners = new AbortController();
  const { signal } = listeners;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [...root.querySelectorAll<HTMLElement>("[data-scene]")];
  const quiet = [...root.querySelectorAll("[data-scene-quiet]")];
  const ticker = root.querySelector("nav");

  let scene: SpaceScene | null = null;
  let request = 0;
  let last = 0;
  let onScreen = true;
  let yaw = GLOBE_YAW;
  let spinFrames = 0;
  let spinTime = 0;
  let canSpin = true;
  const dots = decodeDots(dotFile);
  const levels = dotLevels(dots.countries, COUNTRY_LEVELS);
  const pointer: [number, number] = [0, 0];
  const pointerTarget: [number, number] = [0, 0];

  const places = (): Place[] =>
    sections.map((section) => {
      const { top, height } = section.getBoundingClientRect();
      const slot = section.querySelector("[data-scene-slot]")?.getBoundingClientRect() ?? null;
      return { name: section.dataset.scene ?? "", top, height, slot };
    });

  function frame(now: number) {
    request = 0;
    if (!scene) return;
    const elapsed = last === 0 ? 16 : Math.min(64, now - last);
    last = now;
    const still = reducedMotion.matches;
    const ease = 1 - Math.exp(-elapsed / 180);
    let moving = false;
    for (const axis of [0, 1] as const) {
      const distance = (still ? 0 : pointerTarget[axis]) - pointer[axis];
      if (still || Math.abs(distance) < SETTLED) pointer[axis] += distance;
      else {
        pointer[axis] += distance * ease;
        moving = true;
      }
    }

    const stage = { width: host.clientWidth, height: host.clientHeight };
    const planets = planetsAt(places(), stage, still);
    if (still) yaw = GLOBE_YAW;
    else if (canSpin && !isMotionPaused() && planets.some((p) => p.dots > SPIN_FROM)) {
      yaw += elapsed * SPIN;
      moving = true;
      spinTime += elapsed;
      if (++spinFrames === 40) {
        canSpin = spinTime / spinFrames < TOO_SLOW;
        spinFrames = 0;
        spinTime = 0;
      }
    }
    scene.draw({
      stage,
      planets,
      yaw,
      pointer,
      travel: window.scrollY / stage.height,
      still,
      quiet: quiet.map((element) => element.getBoundingClientRect()),
      clear: Math.max(HEADER, ticker?.getBoundingClientRect().bottom ?? 0),
    });
    canvas.style.opacity = "1";
    // Shows the globe's pause button (Landing.tsx) only where there is something to pause.
    root.toggleAttribute("data-spins", canSpin);
    flatGlobe?.remove();
    flatGlobe = null;
    if (moving) schedule();
    else last = 0;
  }

  function schedule() {
    if (request === 0 && scene && onScreen && !document.hidden) request = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(request);
    request = 0;
    last = 0;
  }

  /** Without WebGL: a still globe on a 2D canvas inside its slot. */
  let flatGlobe: HTMLCanvasElement | null = null;
  function showFlatGlobe() {
    const slot = root.querySelector("[data-scene=exchange] [data-scene-slot]");
    if (!slot || flatGlobe) return;
    flatGlobe = document.createElement("canvas");
    flatGlobe.className = "h-full w-full";
    slot.append(flatGlobe);
    drawStaticGlobe(flatGlobe, dots, levels);
  }

  async function start() {
    const created = await createSpaceScene(canvas, dots, levels);
    if (signal.aborted) created?.destroy();
    else if (created) {
      scene = created;
      schedule();
    } else showFlatGlobe();
  }

  // A lost context (driver reset, too many tabs) hides the canvas, which shows the static sky.
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      stop();
      scene = null;
      root.removeAttribute("data-spins");
      canvas.style.opacity = "0";
      showFlatGlobe();
    },
    { signal },
  );
  canvas.addEventListener("webglcontextrestored", () => void start(), { signal });
  window.addEventListener("scroll", schedule, { signal, passive: true });
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      pointerTarget[0] = event.clientX / window.innerWidth - 0.5;
      pointerTarget[1] = event.clientY / window.innerHeight - 0.5;
      schedule();
    },
    { signal, passive: true },
  );
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : schedule()), { signal });
  reducedMotion.addEventListener("change", schedule, { signal });
  const resize = new ResizeObserver(() => {
    if (flatGlobe) drawStaticGlobe(flatGlobe, dots, levels);
    schedule();
  });
  resize.observe(host);
  resize.observe(root);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  });
  visibility.observe(root);
  const forgetMotion = onMotionChange(schedule);

  host.append(canvas);
  void start();

  return () => {
    listeners.abort();
    resize.disconnect();
    visibility.disconnect();
    forgetMotion();
    root.removeAttribute("data-spins");
    stop();
    scene?.destroy();
    scene = null;
    canvas.remove();
    flatGlobe?.remove();
  };
}
