"use client";

import { useEffect, useRef } from "react";
import { afterPaint } from "@/lib/landing/after-paint";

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
