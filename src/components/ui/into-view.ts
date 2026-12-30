/**
 * The `ref` of a message that appears after an action: brings it into sight. The page's
 * `scroll-padding-bottom` (globals.css) then keeps it clear of the Nia-ORB button, which would
 * cover it on a small phone. Give the message `scroll-mt-20` too, to keep it clear of the header.
 */
export function intoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "nearest" });
}
