// The choice of language, and what must not depend on it, in the browser: the first visit, the
// switch, a reload, a new session, a bad cookie, typed amounts, and what the wallet signs. That
// every page is whole and in one language is checked with the button's place, in pages.mjs.
import { withExchange, vector } from "./exchange.mjs";
import { COOKIE, COPY, WALLET, coveredByOrb, inspect, toEnd } from "./lib.mjs";

const state = (page) => page.evaluate(() => ({ lang: document.documentElement.lang, pressed: document.querySelector("header [aria-pressed=true]")?.textContent, heading: document.querySelector("h1")?.textContent }));
const pick = (page, label) => page.locator("header button[aria-pressed]:visible", { hasText: label }).first().click();
const shows = (page, lang) => page.waitForFunction((l) => document.documentElement.lang === l, lang);

/** Starts without a cookie, so it is for a session in English. */
export async function choice(s) {
  const portugueseBrowser = { locale: "pt-BR" };
  await s.page(1366, 768, async (page, context) => {
    const errors = [];
    // wagmi has a cookie of its own.
    const chosen = async () => (await context.cookies()).filter((cookie) => cookie.name.startsWith("niara"));
    page.on("console", (m) => m.type() === "error" && !/Failed to load resource|ERR_|Could not connect|NetworkError|CORS|access control/i.test(m.text()) && errors.push(m.text().slice(0, 200)));
    page.on("pageerror", (error) => errors.push(String(error).slice(0, 200)));
    await s.open(page, "/docs");
    const first = await state(page);
    const asked = await page.evaluate(() => navigator.language);
    s.check(asked === "pt-BR" && first.lang === "en" && first.pressed === "EN" && first.heading === COPY.en.docs && (await chosen()).length === 0, `first visit with a browser in ${asked}: English, and no language cookie ${JSON.stringify(first)}`);

    const height = await page.evaluate(() => document.querySelector("header").offsetHeight);
    await page.evaluate(() => { window.kept = true; });
    await pick(page, "PT");
    await shows(page, "pt-BR");
    const switched = await state(page);
    const same = await page.evaluate((h) => window.kept === true && document.querySelector("header").offsetHeight === h, height);
    s.check(switched.pressed === "PT" && switched.heading === COPY.pt.docs && same, `switch: the same page turns Portuguese, and the header keeps its height ${JSON.stringify(switched)}`);
    const [cookie, ...others] = await chosen();
    const days = Math.round((cookie.expires - Date.now() / 1000) / 86_400);
    s.check(others.length === 0 && cookie.name === COOKIE && cookie.value === "pt" && cookie.secure && !cookie.httpOnly && cookie.sameSite === "Lax" && cookie.path === "/" && cookie.domain === "localhost" && days === 365, `switch: one cookie, ${cookie.name}=${cookie.value}, ${cookie.domain}, ${cookie.sameSite}, secure ${cookie.secure}, ${days} days`);
    await page.reload();
    s.check((await state(page)).heading === COPY.pt.docs, "reload: still Portuguese");
    const html = await (await context.request.get(`${s.base}/docs`)).text();
    s.check(html.includes('<html lang="pt-BR"') && html.includes(COPY.pt.docs), "the server already sends Portuguese");

    // What a browser keeps when it is closed.
    const kept = await context.storageState();
    await s.page(1366, 768, async (later) => {
      await s.open(later, "/contact");
      s.check((await state(later)).lang === "pt-BR", "new session: still Portuguese");
      await pick(later, "EN");
      await shows(later, "en");
      await later.reload();
      s.check((await state(later)).lang === "en", "and back to English, also after a reload");
    }, { ...portugueseBrowser, storageState: kept });
    s.check(errors.length === 0, `no hydration or CSP error on the way ${errors[0] ?? ""}`);
  }, portugueseBrowser);

  for (const value of ["fr", "PT", "pt-BR", "pt%20", "__proto__"]) {
    await s.page(390, 844, async (page, context) => {
      await context.addCookies([{ name: COOKIE, value, url: s.base }]);
      await s.open(page, "/docs");
      const now = await state(page);
      s.check(now.lang === "en" && now.heading === COPY.en.docs, `cookie "${value}": English`);
    }, portugueseBrowser);
  }
  // The menu of a phone has the switch too, and it is the same one.
  await s.page(320, 568, async (page) => {
    await s.open(page, "/docs");
    await pick(page, "PT");
    await shows(page, "pt-BR");
    const r = await page.evaluate(() => ({ height: document.querySelector("header").offsetHeight, wide: document.documentElement.scrollWidth - innerWidth }));
    s.check(r.height <= 69 && r.wide <= 0, `320px: the switch is in the header ${JSON.stringify(r)}`);
  });
}

const ORDER = {
  "solana-devnet": { tab: "Solana devnet", text: vector("solGtcHex"), cancel: vector("solCancelHex"), total: { en: "US$ 250.00 USDT", pt: "US$ 250,00 USDT" } },
  "base-sepolia": { tab: "Base Sepolia", text: vector("evmGtcSig"), cancel: vector("evmCancelSig"), total: { en: "10 XIS3", pt: "10 XIS3" } },
};
const plain = (text) => text.replaceAll("\u00a0", " ");

/**
 * /trade with an exchange that answers, on each width: nothing cut with an order being typed.
 * Then the order and its cancellation are signed, and both must be the engine's own vectors,
 * whatever the language of the page.
 */
export async function trading(s) {
  const copy = COPY[s.lang];
  for (const [w, h, chain] of [[320, 568, "solana-devnet"], [390, 844, "solana-devnet"], [768, 1024, "base-sepolia"], [1366, 768, "base-sepolia"]]) {
    await s.page(w, h, async (page) => {
      const signed = await withExchange(page, chain);
      const order = ORDER[chain];
      await s.open(page, "/trade");
      await page.getByRole("tab", { name: order.tab }).click();
      await page.getByRole("button", { name: copy.connect, exact: true }).first().click();
      await page.locator("dialog[open]").getByRole("button", { name: new RegExp(`^${copy.connectWallet} ${WALLET}`) }).first().click();
      await page.locator("dialog[open]").waitFor({ state: "detached" });
      const ticket = page.locator("section[aria-labelledby=ticket-heading]");
      if (chain === "base-sepolia") await ticket.getByRole("button", { name: copy.sell, exact: true }).click();
      await ticket.locator("#ticket-lots").fill("5");
      const price = ticket.locator("#ticket-price");

      // Ambiguous in both languages: refused, never guessed.
      await price.fill("1,000");
      const comma = plain(await ticket.locator("#ticket-price-hint").innerText());
      await price.fill("1.000");
      const point = plain(await ticket.locator("#ticket-price-hint").innerText());
      const place = ticket.getByRole("button", { name: copy.place, exact: true });
      s.check([comma, point].every((text) => /\b1 (or|ou) 1000\./.test(text)) && (await place.isDisabled()), `${w}px ${chain}: "1,000" and "1.000" are refused: ${point}`);

      await price.fill(copy.price);
      await ticket.locator("details summary").click();
      await ticket.getByText(copy.total(order), { exact: false }).first().waitFor();
      const meaning = plain(await ticket.locator("details").innerText());
      s.check(meaning.includes(copy.meaning) && meaning.includes(copy.perLot), `${w}px ${chain}: the meaning of the signed text is beside it, in the page's language`);
      const wrong = await inspect(s, page);
      s.check(wrong.length === 0, `${w}px ${chain} with data: nothing cut, one language ${wrong.slice(0, 8).join("; ")}`);
      await s.shot(page, `trade-data-${w}`, { fullPage: true });

      await place.click();
      await ticket.getByText(copy.explain).waitFor();
      s.check(signed.length === 1 && signed[0] === order.text, `${w}px ${chain}: the signed order is the engine's vector, byte by byte`);
      const explained = plain(await ticket.innerText());
      s.check(explained.includes(order.total[s.lang]), `${w}px ${chain}: the approval says ${order.total[s.lang]}`);
      await s.shot(page, `trade-approval-${w}`, { fullPage: true });
      await ticket.getByRole("button", { name: copy.cancel, exact: true }).click();
      await ticket.getByText(copy.notSent).waitFor();

      await page.getByRole("button", { name: copy.cancelOrder, exact: true }).first().click();
      await page.getByText(copy.unavailable).first().waitFor();
      s.check(signed.length === 2 && signed[1] === order.cancel, `${w}px ${chain}: so is the signed cancellation`);
      await toEnd(page);
      const covered = await page.evaluate(coveredByOrb);
      s.check(covered.length === 0, `${w}px ${chain} with data: nothing under the button at the end ${covered.join(" | ")}`);
    });
  }
}

/** A typed amount keeps its value when the language changes under it. */
export async function amounts(s) {
  await s.page(1366, 768, async (page) => {
    await withExchange(page);
    await s.open(page, "/trade");
    const price = page.locator("#ticket-price");
    await price.fill("1234.5");
    await pick(page, "PT");
    await shows(page, "pt-BR");
    const portuguese = await price.inputValue();
    await pick(page, "EN");
    await shows(page, "en");
    s.check(portuguese === "1234,5" && (await price.inputValue()) === "1234.5", `a typed 1234.5 turns into ${portuguese} and back`);
    await s.open(page, "/exchange");
    const amount = page.locator("main input").first();
    await amount.fill("2.5");
    await pick(page, "PT");
    await shows(page, "pt-BR");
    s.check((await amount.inputValue()) === "2,5", `the converter's 2.5 turns into ${await amount.inputValue()}`);
  });
}
