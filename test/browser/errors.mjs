// The two error pages, in a production build that crashes on purpose (scripts/check-browsers.mjs
// adds the crashes to a copy of the site): /boom for a page, a cookie for the root layout.
import { COPY, SIZES, coveredByOrb, inspect } from "./lib.mjs";

const toEnd = (page) => page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));

/** A page that crashes: the layout, and the button with it, stay. */
export async function pageError(s) {
  for (const [w, h] of SIZES) {
    for (const path of ["/boom", "/boom/server"]) {
      await s.page(w, h, async (page) => {
        await s.open(page, path);
        await page.getByText(COPY[s.lang].crashed).waitFor();
        const wrong = await inspect(s, page);
        s.check(wrong.length === 0, `${w}px ${path}: whole and in one language ${wrong.join("; ")}`);
        await toEnd(page);
        await page.waitForTimeout(150);
        const covered = await page.evaluate(coveredByOrb);
        const orb = page.locator("[data-nia-orb]");
        s.check((await orb.count()) === 1 && (await orb.isVisible()) && (await page.locator("header").isVisible()) && covered.length === 0, `${w}px ${path}: error page with the header and the button ${covered.join(" | ")}`);
        if (path === "/boom") await s.shot(page, `error-${w}`);
      });
    }
  }
}

/** The root layout crashes, on the server or in the browser: global-error.tsx, on its own. */
export async function layoutError(s) {
  for (const where of ["server", "browser"]) {
    for (const [w, h] of SIZES) {
      await s.page(w, h, async (page, context) => {
        const violations = [];
        page.on("console", (m) => m.type() === "error" && /content.security/i.test(m.text()) && violations.push(m.text().slice(0, 200)));
        await context.addCookies([{ name: "crash", value: where, url: s.base }]);
        const response = await page.goto(`${s.base}/docs`, { waitUntil: "load" });
        const label = `${w}px layout crash in the ${where}`;
        await page.getByText("Niara could not be shown").waitFor();
        const orb = page.locator("[data-nia-orb] button");
        const r = await page.evaluate(() => {
          const box = document.querySelector("[data-nia-orb]").getBoundingClientRect();
          return {
            background: getComputedStyle(document.body).backgroundColor, layout: document.querySelectorAll("header, footer").length,
            left: box.left, bottom: innerHeight - box.bottom, size: box.width, width: document.documentElement.clientWidth, wide: document.documentElement.scrollWidth - innerWidth, title: document.title,
          };
        });
        const both = (await page.getByText("Não foi possível mostrar a Niara").isVisible()) && (await page.getByRole("button", { name: "Reload the page / Recarregar a página" }).isVisible());
        s.check(response.status() === (where === "server" ? 500 : 200) && both && r.layout === 0, `${label}: its own page, in English and Portuguese (status ${response.status()})`);
        s.check(r.background === "rgb(5, 7, 14)" && r.width === w && r.wide <= 0 && r.title === "Niara" && violations.length === 0, `${label}: styled, and nothing against the CSP ${JSON.stringify(r)} ${violations[0] ?? ""}`);
        s.check((await orb.isVisible()) && r.left === 16 && r.bottom === 16 && r.size === (w < 640 ? 48 : 56), `${label}: the button is in its place`);
        await s.shot(page, `layout-crash-${where}-${w}`);
        await orb.click();
        const status = page.getByRole("status");
        s.check(/coming soon[\s\S]*em breve/.test(await status.innerText()), `${label}: the button answers`);
        await page.keyboard.press("Escape");
        s.check((await status.innerText()) === "", `${label}: Esc closes its panel`);
        await toEnd(page);
        const covered = await page.evaluate(coveredByOrb);
        s.check(covered.length === 0, `${label}: nothing under the button ${covered.join(" | ")}`);
        await context.clearCookies();
        await page.getByRole("button", { name: /Reload/ }).click();
        await page.locator("header").waitFor();
        s.check((await page.locator("[data-nia-orb]").count()) === 1, `${label}: reloading brings the site back`);
      });
    }
  }
}
