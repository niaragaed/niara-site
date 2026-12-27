/** Runs `task` once the page has painted and the browser is idle. Returns its cancel. */
export function afterPaint(task: () => void): () => void {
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
