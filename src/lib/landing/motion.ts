// One switch for what moves by itself on the landing page: the ticker and the turning globe.
// Pausing one pauses both. It is not stored, so each visit starts with motion on.

let paused = false;
const listeners = new Set<() => void>();

export const isMotionPaused = () => paused;

export function setMotionPaused(value: boolean) {
  if (value === paused) return;
  paused = value;
  for (const listener of listeners) listener();
}

/** Calls `listener` after each change. Returns its removal. */
export function onMotionChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
