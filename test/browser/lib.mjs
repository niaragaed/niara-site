// Shared by the browser checks. They run on built sites, over local https: the site's CSP has
// `upgrade-insecure-requests`, and WebKit applies it to localhost too.
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** Every page of the site, and one that does not exist. */
export const ROUTES = ["/", "/futures", "/trade", "/exchange", "/assets", "/profile", "/pilot", "/docs", "/contact", "/styleguide", "/no-such-page"];
/** Small phone, phone, tablet, laptop. */
export const SIZES = [[320, 568], [390, 844], [768, 1024], [1366, 768]];
/** The height an on-screen keyboard takes on each of them, for a browser that shrinks the page. */
export const KEYBOARD = { 320: 253, 390: 336, 768: 398, 1366: 0 };

/**
 * Where Playwright's WebKit cannot find its system libraries and there is no root to install
 * them, a launcher with unpacked ones can be at this path. It is used when it exists.
 */
export function webkitLauncher() {
  const path = process.env.NIARA_WEBKIT_LAUNCHER || join(homedir(), ".local/webkit-libs/pw_run.sh");
  return existsSync(path) ? path : undefined;
}

/** One engine on one built site. `check` records a result; nothing throws on a failed one. */
export class Session {
  constructor({ engine, browser, base, build, screens }) {
    Object.assign(this, { engine, browser, base, build, screens, passed: 0, failures: [] });
    if (screens) mkdirSync(screens, { recursive: true });
  }

  check(ok, message) {
    if (ok) this.passed++;
    else this.failures.push(message);
    console.log(`${ok ? "ok  " : "FAIL"} ${this.engine} ${this.build} ${message}`);
  }

  /** Runs `task` with a new page of this size, and closes it whatever happens. */
  async page(width, height, task, options = {}) {
    const context = await this.browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, ...options });
    context.setDefaultNavigationTimeout(60_000);
    context.setDefaultTimeout(30_000);
    try {
      return await task(await context.newPage(), context);
    } finally {
      await context.close();
    }
  }

  async open(page, path) {
    await page.goto(this.base + path, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready.then(() => null));
  }

  async shot(page, name, options = {}) {
    if (this.screens) await page.screenshot({ path: join(this.screens, `${this.build}-${name}-${this.engine}.png`), ...options });
  }
}

/** In the page: every control and every line of text that crosses the button's box. */
export function coveredByOrb() {
  const orb = document.querySelector("[data-nia-orb]");
  if (!orb || getComputedStyle(orb).visibility === "hidden") return [];
  const box = orb.firstElementChild.getBoundingClientRect();
  const crosses = (r) => r.width > 0 && r.height > 0 && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top;
  const seen = (element) => {
    if (element.closest("[data-nia-orb], [aria-hidden=true], .sr-only")) return false;
    for (let e = element; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.visibility === "hidden" || style.display === "none" || style.opacity === "0") return false;
    }
    return true;
  };
  const found = [];
  for (const e of document.querySelectorAll("a, button, input, select, textarea, [role=button]")) {
    if (seen(e) && [...e.getClientRects()].some(crosses)) found.push(`<${e.tagName.toLowerCase()}> ${(e.innerText || e.ariaLabel || e.id).slice(0, 40)}`);
  }
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const text = texts.currentNode;
    if (!text.data.trim() || !seen(text.parentElement)) continue;
    const range = document.createRange();
    range.selectNodeContents(text);
    if ([...range.getClientRects()].some(crosses)) found.push(`"${text.data.trim().slice(0, 40)}"`);
  }
  return found;
}

/** In the page: how many of nine points of the button's place would give their click to it. */
export function orbHits() {
  const box = document.querySelector("[data-nia-orb]").firstElementChild.getBoundingClientRect();
  let hits = 0;
  for (const x of [0.2, 0.5, 0.8]) {
    for (const y of [0.2, 0.5, 0.8]) {
      const top = document.elementFromPoint(box.left + box.width * x, box.top + box.height * y);
      if (top?.closest("[data-nia-orb]")) hits++;
    }
  }
  return hits;
}

/** Answers the order service with one made-up market, so /trade shows its real order form. */
export async function withMarket(context) {
  const market = { asset: "So11111111111111111111111111111111111111112", symbol: "TEST", name: "Test only", assetDecimals: 6, lotSize: "1000000", status: "approved" };
  const chain = {
    id: "solana-devnet", kind: "solana", caip2: "solana:devnet", evmChainId: null, settlementProgram: null, quoteAsset: null,
    minOrderNotional: "0", maxIntentValiditySecs: 2592000, ordersAccepted: true, settlementEnabled: true, markets: [market],
  };
  await context.route("**/v1/**", (route) => {
    const markets = new URL(route.request().url()).pathname === "/v1/markets";
    return route.fulfill({ status: markets ? 200 : 503, headers: { "access-control-allow-origin": "*" }, json: markets ? { chains: [chain] } : { error: "test" } });
  });
}

/** Announces a wallet (EIP-6963) on the wrong network that refuses to switch, and, when asked, to connect. */
export async function withWallet(context, { refuseConnection = false } = {}) {
  await context.addInitScript((refuse) => {
    const rejected = () => Object.assign(new Error("User rejected the request."), { code: 4001 });
    const accounts = ["0x000000000000000000000000000000000000dEaD"];
    // Empty until the visitor connects, or wagmi would reconnect it by itself.
    let granted = [];
    const provider = {
      request: async ({ method }) => {
        if (method === "eth_chainId") return "0x1";
        if (method === "eth_accounts") return granted;
        if (method === "eth_requestAccounts" && !refuse) return (granted = accounts);
        // What wagmi asks first.
        if (method === "wallet_requestPermissions" && !refuse) {
          granted = accounts;
          return [{ parentCapability: "eth_accounts", caveats: [{ type: "restrictReturnedAccounts", value: accounts }] }];
        }
        throw rejected();
      },
      on() {},
      removeListener() {},
    };
    const icon = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";
    const detail = Object.freeze({ info: { uuid: "6f1c1f0e-0000-4000-8000-000000000001", name: "Test Wallet", rdns: "test.wallet", icon }, provider });
    const announce = () => window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail }));
    window.addEventListener("eip6963:requestProvider", announce);
    announce();
  }, refuseConnection);
}
