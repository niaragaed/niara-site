"use client";

import { useId } from "react";
import { NIA_ORB_ANIMATED } from "./nia-orb-animated.art";

/**
 * Nia-ORB blinking and rocking, for large sizes. Decorative, like NiaOrbIcon, and still with
 * reduced motion (the rule is in the drawing's own style).
 *
 * Its style element is page-wide CSS, so every id, class and keyframe name in it carries this
 * instance's id. The CSP allows inline styles (style-src 'unsafe-inline'); a nonce there would
 * turn that off, and this drawing would need the nonce too. A client component because ids made
 * by server components start again on every navigation and could repeat.
 */
export function NiaOrbAnimated({ className }: { className?: string }) {
  const id = useId().replace(/[^\w-]/g, "_");
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      className={className}
      dangerouslySetInnerHTML={{ __html: NIA_ORB_ANIMATED.replaceAll("@nia-", `${id}nia-`).replaceAll("@no-", `${id}no-`) }}
    />
  );
}
