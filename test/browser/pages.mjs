// The pages themselves, on every build: the floating button's place and panel, the hero, the
// strip of names, the animated orb.
import { COPY, ROUTES, SIZES, coveredByOrb, inspect, toEnd } from "./lib.mjs";

/**
 * On every page and width: no text cut, out of the screen or in the other language; one button,
 * in its place, and nothing under it at the end of the page.
 */
export async function place(s) {
  for (const [w, h] of SIZES) {
    await s.page(w, h, async (page) => {
      const wrong = [];
      for (const route of ROUTES) {
        await s.open(page, route);
        const at = await page.evaluate(() => {
          const all = document.querySelectorAll("[data-nia-orb]");
          const box = all[0]?.firstElementChild.getBoundingClientRect();
          return box && { count: all.length, size: box.width, left: box.left, bottom: innerHeight - box.bottom, wide: document.documentElement.scrollWidth - innerWidth };
        });
        if (!at || at.count !== 1 || at.size !== (w < 640 ? 48 : 56) || at.left < 16 || at.bottom < 16 || at.wide > 0) wrong.push(`${route} ${JSON.stringify(at)}`);
        // Its charts draw themselves for a second and a half: before that, a picture shows half of them.
        if (route === "/assets") await page.waitForTimeout(1800);
        for (const text of await inspect(s, page)) wrong.push(`${route} ${text}`);
        await s.shot(page, `page-${route === "/" ? "home" : route.slice(1)}-${w}`, { fullPage: route !== "/" });
        await toEnd(page);
        const covered = await page.evaluate(coveredByOrb);
        if (covered.length > 0) wrong.push(`${route} covers ${covered.join(" | ")}`);
      }
      s.check(wrong.length === 0, `${w}px, ${ROUTES.length} pages: whole, in one language, and the button covers nothing ${wrong.slice(0, 12).join("; ")}`);
    });
  }
}

export async function panel(s) {
  const { orb: name, soon, close } = COPY[s.lang];
  await s.page(390, 844, async (page, context) => {
    await s.open(page, "/docs");
    const button = page.getByRole("button", { name });
    const dialog = page.getByRole("dialog");
    const back = async () => (await dialog.count()) === 0 && (await page.evaluate(() => document.activeElement.getAttribute("aria-label"))) === name;
    await button.focus();
    await page.keyboard.press("Enter");
    await dialog.waitFor();
    s.check((await dialog.innerText()).includes(soon), "panel: Enter opens it and it says coming soon");
    await s.shot(page, "panel-390");
    await page.keyboard.press("Escape");
    s.check(await back(), "panel: Esc closes it and the focus is back");
    await button.click();
    await page.getByRole("button", { name: close, exact: true }).click();
    s.check(await back(), "panel: so does its close button");
    await button.click();
    await page.mouse.click(300, 300);
    s.check((await dialog.count()) === 0 && context.pages().length === 1, "panel: so does a click outside, and no tab opened");
    await page.emulateMedia({ media: "print" });
    s.check(!(await page.locator("[data-nia-orb]").isVisible()), "panel: the button does not print");
  });
}

/** With a WhatsApp address the button is a link to exactly that address. */
export async function link(s, chat) {
  await s.page(390, 844, async (page) => {
    await s.open(page, "/trade");
    const a = page.getByRole("link", { name: COPY[s.lang].orb });
    const got = await Promise.all(["href", "target", "rel"].map((attribute) => a.getAttribute(attribute)));
    s.check(got.join(" ") === `${chat} _blank noopener noreferrer`, "button with an address: that exact link, in a new tab");
  });
}

export async function hero(s) {
  for (const [w, h] of [[1366, 609], [390, 844], [320, 568], [768, 1024], [1024, 768]]) {
    await s.page(w, h, async (page) => {
      await s.open(page, "/");
      const r = await page.evaluate(() => {
        const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
        const orb = rect("#nia-orb-name");
        const list = rect("ul[aria-labelledby=nia-orb-name]");
        return { bottom: rect('a[href="#discover"]').bottom, beside: orb.right <= list.left + 1, above: orb.bottom <= list.top + 1, wide: document.documentElement.scrollWidth - innerWidth };
      });
      const mustFit = w === 1366 || w === 390;
      s.check((!mustFit || r.bottom <= h) && (w >= 1024 ? r.beside : r.above) && r.wide <= 0, `hero ${w}x${h} ${JSON.stringify(r)}`);
      await s.shot(page, `hero-${w}x${h}`);
    });
  }
}

/** The names by keyboard: each one in sight, and the strip as before when the focus leaves. */
export async function strip(s) {
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    await s.page(w, h, async (page) => {
      await s.open(page, "/");
      const at = (time) => page.evaluate((t) => { document.querySelector(".animate-ticker").getAnimations()[0].currentTime = t; }, time);
      await at(40_000); // 40 s into the 60 s loop, without waiting for it
      await page.locator("section[data-scene=hero] button").first().focus();
      const hidden = [];
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press(s.engine === "webkit" ? "Alt+Tab" : "Tab");
        const name = await page.evaluate(() => {
          const e = document.activeElement;
          const nav = e.closest("nav")?.getBoundingClientRect();
          const r = e.getBoundingClientRect();
          return nav && r.left >= nav.left - 1 && r.right <= nav.right + 1 ? null : e.textContent || e.tagName;
        });
        if (name) hidden.push(name);
      }
      s.check(hidden.length === 0, `${w}px names: every focused one is in sight ${hidden.join(", ")}`);
      await page.evaluate(() => document.activeElement.blur());
      await page.waitForTimeout(100);
      s.check(await page.evaluate(() => {
        const row = document.querySelector(".animate-ticker");
        return row.getAnimations()[0]?.playState === "running" && row.parentElement.scrollLeft === 0;
      }), `${w}px names: they move again when the focus leaves`);
      await at(100);
      const card = page.locator("nav:has(.animate-ticker) a").nth(1);
      const before = await card.boundingBox();
      await page.mouse.move(before.x + 40, before.y + 10);
      await page.mouse.down();
      const after = await card.boundingBox();
      s.check(Math.abs(after.x - before.x) < 12, `${w}px names: a mouse press does not make them jump`);
      await page.mouse.move(w / 2, 500);
      await page.mouse.up();
    });
  }
}

/** The animated drawing: it moves, stops with reduced motion, and leaves the page alone. */
export async function animatedOrb(s) {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    await s.page(1366, 900, async (page) => {
      const errors = [];
      page.on("console", (m) => m.type() === "error" && /content.security/i.test(m.text()) && errors.push(m.text()));
      await s.open(page, "/styleguide");
      const drawing = page.locator('main svg[viewBox="0 0 512 512"]');
      const r = await page.evaluate(() => {
        const own = [...document.querySelectorAll('main svg[viewBox="0 0 512 512"]')];
        const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
        const nia = document.getAnimations().filter((a) => /nia-/.test(a.animationName ?? ""));
        return { orbs: own.length, repeated: ids.length - new Set(ids).size, moving: nia.length, outside: nia.filter((a) => !own.some((svg) => svg.contains(a.effect.target))).length };
      });
      const still = reducedMotion === "reduce";
      s.check(r.orbs === 2 && r.repeated === 0 && r.outside === 0 && (still ? r.moving === 0 : r.moving > 10) && errors.length === 0, `animated orb, motion ${reducedMotion} ${JSON.stringify(r)} ${errors[0] ?? ""}`);
      if (still) {
        const first = await drawing.last().screenshot();
        await page.waitForTimeout(500);
        s.check(first.equals(await drawing.last().screenshot()), "animated orb, motion reduce: its pixels stay the same");
      }
    }, { reducedMotion });
  }
}
