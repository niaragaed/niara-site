"use client";

import { useEffect, useRef } from "react";

/** Runs `task` once the page has painted and the browser is idle. Returns its cancel. */
function afterPaint(task: () => void): () => void {
  let idle = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const frame = requestAnimationFrame(() => {
    // A timer set inside a frame runs after that frame is on screen.
    timer = setTimeout(() => {
      // Safari has no requestIdleCallback.
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(task, { timeout: 2000 });
      else timer = setTimeout(task, 200);
    }, 0);
  });
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}

/**
 * The WebGL scene behind the landing page. It covers the static sky (StaticSky, HeroHorizon)
 * once it has drawn; without WebGL, or before it loads, the static sky is what people see.
 * Its code is a separate chunk, asked for only after the text is painted.
 */
export function SpaceBackdrop() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    const root = element?.parentElement;
    if (!element || !root) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const cancel = afterPaint(() => {
      import("./scene/run").then(
        ({ runScene }) => {
          if (!cancelled) stop = runScene(element, root);
        },
        () => {
          // The chunk did not load (offline, new deploy): the static sky stays.
        },
      );
    });
    return () => {
      cancelled = true;
      cancel();
      stop?.();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh" />;
}
