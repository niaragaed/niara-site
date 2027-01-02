// Shared by the browser checks. They run on built sites, over local https: the site's CSP has
// `upgrade-insecure-requests`, and WebKit applies it to localhost too.
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { englishIn } from "../i18n/english.mjs";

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

/** The site's language cookie (src/lib/i18n/languages.ts). */
export const COOKIE = "niara_ui_lang";

/** The made-up wallet of the checks. Not an English word: the checks look for those. */
export const WALLET = "Carteira Xis";

/** What the checks look for on the page, in each language. */
export const COPY = {
  en: {
    docs: "Documentation", orb: "Talk to Nia-ORB on WhatsApp", soon: "coming soon", close: "Close", connect: "Connect wallet", connectWallet: "Connect", switchNetwork: "Switch to Sepolia",
    crashed: "This page could not be shown", sell: "Sell", price: "25.00", place: "Sign and place order", meaning: "What it means", perLot: "US$ 25.00 USDT",
    total: () => "US$ 125.00 USDT", explain: "Before your wallet opens: the approval", cancel: "Cancel", notSent: "Nothing was sent", cancelOrder: "Cancel (signed)", unavailable: "The order service is temporarily unavailable",
  },
  pt: {
    docs: "Documentação", orb: "Falar com a Nia-ORB no WhatsApp", soon: "chega em breve", close: "Fechar", connect: "Conectar carteira", connectWallet: "Conectar", switchNetwork: "Mudar para Sepolia",
    crashed: "Não foi possível mostrar esta página", sell: "Vender", price: "25,00", place: "Assinar e enviar ordem", meaning: "O que isso quer dizer", perLot: "US$ 25,00 USDT",
    total: () => "US$ 125,00 USDT", explain: "Antes de a carteira abrir: a aprovação", cancel: "Cancelar", notSent: "Nada foi enviado", cancelOrder: "Cancelar (com assinatura)", unavailable: "O serviço de ordens está temporariamente indisponível",
  },
};

/** One engine on one built site, in one language. `check` records a result; nothing throws on a failed one. */
export class Session {
  constructor({ engine, browser, base, build, lang, screens }) {
    Object.assign(this, { engine, browser, base, build, lang, screens, passed: 0, failures: [] });
    if (screens) mkdirSync(screens, { recursive: true });
  }

  check(ok, message) {
    if (ok) this.passed++;
    else this.failures.push(message);
    console.log(`${ok ? "ok  " : "FAIL"} ${this.engine} ${this.build} ${this.lang} ${message}`);
  }

  /** Runs `task` with a new page of this size, and closes it whatever happens. */
  async page(width, height, task, options = {}) {
    const context = await this.browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, ...options });
    // English needs no cookie: it is what a first visit gets.
    if (this.lang !== "en") await context.addCookies([{ name: COOKIE, value: this.lang, url: this.base }]);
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
    if (this.screens) await page.screenshot({ path: join(this.screens, `${this.lang}-${this.build}-${name}-${this.engine}.png`), ...options });
  }
}

export const toEnd = async (page) => {
  // Twice: images and charts that load on the way make the page longer.
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(150);
  }
};

/** In the page: every text that is cut by its box, leaves the screen or makes the page wider than it. */
export function cutText() {
  const wrong = [];
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) wrong.push(`the page is ${wide}px too wide`);
  for (const e of document.querySelectorAll("body *")) {
    if (e.closest("[aria-hidden=true], .sr-only, svg, [inert]") || e.getClientRects().length === 0) continue;
    const box = e.getBoundingClientRect();
    if (box.width <= 2 || ![...e.childNodes].some((node) => node.nodeType === 3 && node.data.trim())) continue;
    const style = getComputedStyle(e);
    const name = e.textContent.trim().slice(0, 40);
    if (style.display !== "inline" && e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(style.overflowX)) wrong.push(`cut: ${name}`);
    let parent = e.parentElement;
    // The moving names and the tables scroll inside their own box.
    while (parent && getComputedStyle(parent).overflowX === "visible") parent = parent.parentElement;
    if (!parent && (box.right > innerWidth + 1 || box.left < -1)) wrong.push(`out of the screen: ${name}`);
  }
  // The numbers of the charts, which are hidden from screen readers but not from the eye.
  for (const text of document.querySelectorAll("svg.recharts-surface text")) {
    const [box, chart] = [text.getBoundingClientRect(), text.closest("svg.recharts-surface").getBoundingClientRect()];
    if (box.width > 0 && (box.left < chart.left - 1 || box.right > chart.right + 1)) wrong.push(`cut in the chart: ${text.textContent}`);
  }
  const axis = document.querySelector("[data-candle] + div tr td:last-child")?.getBoundingClientRect();
  for (const e of axis ? document.querySelectorAll("[data-candle] > span") : []) {
    if (e.getBoundingClientRect().right > axis.left + 1) wrong.push(`over the price axis: ${e.textContent}`);
  }
  return [...new Set(wrong)];
}

/** In the page: everything it says, seen or read aloud, except what declares its own language. */
export function textsInPage() {
  const other = (e) => e.closest("[lang]") !== document.documentElement;
  const texts = [document.title, document.querySelector("meta[name=description]")?.content ?? ""];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement;
    if (!e.closest("script, style, code") && !other(e)) texts.push(walk.currentNode.data);
  }
  for (const e of document.querySelectorAll("body [aria-label], body [alt], body [title], body [placeholder]")) {
    if (!other(e)) for (const attribute of ["aria-label", "alt", "title", "placeholder"]) texts.push(e.getAttribute(attribute) ?? "");
  }
  return [...new Set(texts.map((text) => text.trim()).filter(Boolean))];
}

/** What English copy has no use for. The names of documents and of this file's wallet are not copy. */
const PORTUGUESE = /[ãõçáéíóúâêôà]|\b(não|você|uma|para|ordens?|carteira)\b/i;
const NAMES = new RegExp(`Numéro fiscal|${WALLET}`, "g");

/** What is wrong with the page as it is now: a text cut or out of the screen, or in the other language. */
export async function inspect(s, page) {
  const lang = await page.evaluate(() => document.documentElement.lang);
  const wrong = lang === (s.lang === "pt" ? "pt-BR" : "en") ? [] : [`the page is in ${lang}`];
  // An arrow that is still turning is wider than itself: the places are right once it has stopped.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished)));
  wrong.push(...(await page.evaluate(cutText)));
  for (const text of await page.evaluate(textsInPage)) {
    const copy = text.replace(NAMES, "");
    if (s.lang === "pt" ? englishIn(copy).length > 0 : PORTUGUESE.test(copy)) wrong.push(`other language: ${text.slice(0, 80)}`);
  }
  return wrong;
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
  const market = { asset: "So11111111111111111111111111111111111111112", symbol: "XIS3", name: "Xis", assetDecimals: 6, lotSize: "1000000", status: "approved" };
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
  await context.addInitScript(({ refuse, name }) => {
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
    const detail = Object.freeze({ info: { uuid: "6f1c1f0e-0000-4000-8000-000000000001", name, rdns: "test.wallet", icon }, provider });
    const announce = () => window.dispatchEvent(new CustomEvent("eip6963:announceProvider", { detail }));
    window.addEventListener("eip6963:requestProvider", announce);
    announce();
  }, { refuse: refuseConnection, name: WALLET });
}
