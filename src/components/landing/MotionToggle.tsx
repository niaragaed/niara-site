"use client";

import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useDict } from "@/context/LanguageContext";
import { isMotionPaused, onMotionChange, setMotionPaused } from "@/lib/landing/motion";

export const useMotionPaused = () => useSyncExternalStore(onMotionChange, isMotionPaused, () => false);

/** Pauses and resumes the ticker and the globe. Hidden with reduced motion: nothing moves then. */
export function MotionToggle({ className = "" }: { className?: string }) {
  const t = useDict().landing.motion;
  const paused = useMotionPaused();
  const Icon = paused ? Play : Pause;
  const label = paused ? t.play : t.pause;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setMotionPaused(!paused)}
      className={`flex min-h-11 w-11 shrink-0 items-center justify-center bg-bg-base text-text-secondary transition-colors hover:text-text-primary focus-visible:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-cyan motion-reduce:hidden ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
