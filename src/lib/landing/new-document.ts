/** True when exactly one of the two addresses is the landing page of the same site. */
export function crossesHome(from: Pick<URL, "origin" | "pathname">, to: Pick<URL, "origin" | "pathname">): boolean {
  return from.origin === to.origin && (from.pathname === "/") !== (to.pathname === "/");
}
