import { NIA_ORB_ICON } from "./nia-orb-icon.art";

/**
 * Nia-ORB for small sizes (16 to 48 px). Decorative: write its name next to it, or on the
 * button it is in. The drawing has no id, so any number of them can share a page.
 */
export function NiaOrbIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
      dangerouslySetInnerHTML={{ __html: NIA_ORB_ICON }}
    />
  );
}
