// The floating button against everything that opens over the page or needs the room: it is never
// above a dialog, and never takes a click meant for something else. The site has no toasts: its
// messages are part of the page or of the dialog, and one of each is checked here.
import { COPY, KEYBOARD, SIZES, WALLET, coveredByOrb, inspect, orbHits, withMarket, withWallet } from "./lib.mjs";

const orbButton = (page) => page.locator("[data-nia-orb]").locator("button[aria-expanded], a").first();
const place = (page) => page.evaluate(() => {
  const r = document.querySelector("[data-nia-orb]").firstElementChild.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
});

export async function dialog(s) {
  for (const [w, h] of SIZES) {
    await s.page(w, h, async (page, context) => {
      await withWallet(context, { refuseConnection: true });
      await s.open(page, "/pilot");
      const before = context.pages().length;
      const connect = page.getByRole("button", { name: COPY[s.lang].connect }).first();
      const open = page.locator("dialog[open]");
      await connect.click();
      await open.waitFor();
      s.check((await page.evaluate(orbHits)) === 0, `${w}px wallet dialog: no point of the button takes a click`);
      const wrong = await inspect(s, page);
      s.check(wrong.length === 0, `${w}px wallet dialog: whole and in one language ${wrong.join("; ")}`);
      await s.shot(page, `dialog-${w}`);
      await page.mouse.click(...(await place(page)));
      const expanded = await page.evaluate(() => document.querySelector("[data-nia-orb] [aria-expanded=true]") !== null);
      s.check(!expanded && context.pages().length === before, `${w}px wallet dialog: a click where the button is does not reach it`);

      if (!(await open.count())) await connect.click();
      await open.getByRole("button", { name: new RegExp(WALLET) }).first().click();
      await open.getByRole("alert").waitFor();
      s.check((await page.evaluate(orbHits)) === 0, `${w}px wallet error in the dialog: the button is under it`);
      const error = await inspect(s, page);
      s.check(error.length === 0, `${w}px wallet error in the dialog: whole and in one language ${error.join("; ")}`);
      await s.shot(page, `dialog-error-${w}`);
    });
  }
}

/** The message on the page itself, when a connected wallet refuses to change network. */
export async function notice(s) {
  for (const [w, h] of SIZES) {
    await s.page(w, h, async (page, context) => {
      await withWallet(context);
      await s.open(page, "/pilot");
      await page.getByRole("button", { name: COPY[s.lang].connect }).first().click();
      const dialog = page.locator("dialog[open]");
      await dialog.getByRole("button", { name: new RegExp(WALLET) }).first().click();
      await dialog.getByRole("alert").waitFor();
      await dialog.getByRole("button", { name: COPY[s.lang].close }).click();
      await dialog.waitFor({ state: "detached" });
      await page.getByRole("button", { name: COPY[s.lang].switchNetwork }).first().click();
      const alert = page.getByRole("alert").first();
      await alert.waitFor();
      const covered = await page.evaluate(coveredByOrb);
      const text = await alert.innerText();
      const outside = await alert.evaluate((e) => !e.closest("dialog") && e.getBoundingClientRect().bottom <= innerHeight);
      s.check(outside && !covered.some((item) => text.includes(item.slice(1, -1))), `${w}px wallet message on the page: in sight, and the button does not cover it ${covered.join(" | ")}`);
      await s.shot(page, `notice-${w}`);
    });
  }
}

export async function menu(s) {
  for (const [w, h] of SIZES.filter(([width]) => width < 1100)) {
    await s.page(w, h, async (page) => {
      for (const path of ["/", "/trade"]) {
        await s.open(page, path);
        await page.locator("header button[aria-expanded]").last().click();
        const nav = page.locator("header nav").last();
        await nav.waitFor();
        await nav.locator("button[aria-expanded]").click();
        const taken = await nav.evaluate((element) => {
          const area = element.getBoundingClientRect();
          const orb = document.querySelector("[data-nia-orb]").firstElementChild.getBoundingClientRect();
          const wrong = [];
          for (const item of element.querySelectorAll("a, button")) {
            const r = item.getBoundingClientRect();
            if (r.bottom > innerHeight || r.width === 0) continue;
            if (!item.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) wrong.push(item.textContent);
          }
          for (let x = orb.left + 4; x < orb.right; x += 8) {
            for (let y = orb.top + 4; y < Math.min(orb.bottom, area.bottom); y += 8) {
              if (document.elementFromPoint(x, y)?.closest("[data-nia-orb]")) wrong.push(`point ${Math.round(x)},${Math.round(y)}`);
            }
          }
          return wrong;
        });
        s.check(taken.length === 0, `${w}px ${path} menu: every item takes its own click ${taken.join(" | ")}`);
        const wrong = await inspect(s, page);
        s.check(wrong.length === 0, `${w}px ${path} menu: whole and in one language ${wrong.join("; ")}`);
        await s.shot(page, `menu-${path === "/" ? "home" : "trade"}-${w}`);
      }
    });
  }
}

/** The order form with the room an on-screen keyboard leaves, each field at the button's height. */
export async function orderForm(s) {
  for (const [w, h] of SIZES) {
    await s.page(w, h, async (page, context) => {
      await withMarket(context);
      await s.open(page, "/trade");
      await page.locator("#ticket-lots").waitFor();
      await page.setViewportSize({ width: w, height: h - KEYBOARD[w] });
      const covered = [];
      for (const id of ["ticket-lots", "ticket-price", "ticket-expiry"]) {
        const field = page.locator(`#${id}`);
        await field.click();
        // The worst place: the field on the same line as the button, where the visitor scrolled it.
        await field.evaluate((e) => {
          const orb = document.querySelector("[data-nia-orb]").firstElementChild.getBoundingClientRect();
          const r = e.getBoundingClientRect();
          scrollBy({ top: r.top + r.height / 2 - (orb.top + orb.height / 2), behavior: "instant" });
        });
        await page.waitForTimeout(100);
        const state = await field.evaluate((e) => {
          const r = e.getBoundingClientRect();
          const free = [0.02, 0.1, 0.25, 0.5, 0.9].every((x) => document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2) === e);
          return { focused: document.activeElement === e, free };
        });
        if (!state.focused || !state.free) covered.push(id);
        if (id === "ticket-price") await s.shot(page, `order-form-${w}`);
      }
      s.check(covered.length === 0, `${w}x${h - KEYBOARD[w]} order form: the field in use is never under the button ${covered.join(", ")}`);
      await page.locator("#ticket-lots").fill("3");
      await page.locator("#ticket-price").fill("2");
      s.check((await page.locator("#ticket-lots").inputValue()) === "3" && (await page.locator("#ticket-price").inputValue()) === "2", `${w}px order form: takes what is typed`);
      await page.evaluate(() => document.activeElement.blur());
      s.check(await orbButton(page).isVisible(), `${w}px order form: the button is back when no field is in use`);
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await page.waitForTimeout(100);
      const end = await page.evaluate(coveredByOrb);
      s.check(end.length === 0, `${w}px order form: nothing under the button at the end of the page ${end.join(" | ")}`);
    });
  }
}
