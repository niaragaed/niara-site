// The home ticker with TradingView's switch on. Their server is replaced by a stand-in here, so
// the slow, failed and blocked cases are the same on every run and the gate does not fail with
// their network. The stand-in does what the real widget was seen doing (docs/market-data.md):
// a closed shadow root, loading boxes drawn with `visibility: visible`, and `tv-widget-ready`
// once the values are painted. `realWidget` is the one check that asks TradingView itself.
const TV = /^https:\/\/[^/]*tradingview(-widget)?\.com\//;

/** Loading boxes are pure magenta and values pure green, to count them in a screenshot. */
const standIn = (dataAfter) => `
customElements.define("tv-ticker-tape", class extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: "closed" });
    root.innerHTML = '<style>:host{display:block}div{position:relative;height:46px;visibility:hidden}div::after{content:"";visibility:visible;position:absolute;inset:0;background:#f0f}p{height:46px;margin:0;background:#0f0}a{display:block;height:32px}</style><div></div><a href="https://www.tradingview.com/">by TradingView</a>';
    ${dataAfter === null ? "" : `setTimeout(() => {
      root.querySelector("div").outerHTML = "<p></p>";
      requestAnimationFrame(() => this.dispatchEvent(new CustomEvent("tv-widget-ready", { bubbles: true, composed: true })));
    }, ${dataAfter});`}
  }
});`;

/** `script`: ms before the script arrives. `data`: ms from then to the values, or null for never. */
export async function withStandIn(context, { script = 0, data = 300, blocked = false } = {}) {
  await context.route(TV, async (route) => {
    if (blocked) return route.abort();
    await new Promise((resolve) => setTimeout(resolve, script));
    // The page may be gone by then.
    await route.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: standIn(data) }).catch(() => {});
  });
}

/** Counts the magenta and green pixels of a PNG, in a page of its own: the site's CSP is strict. */
async function colors(reader, png) {
  return reader.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const canvas = Object.assign(document.createElement("canvas"), { width: bitmap.width, height: bitmap.height });
    const paint = canvas.getContext("2d");
    paint.drawImage(bitmap, 0, 0);
    const { data } = paint.getImageData(0, 0, bitmap.width, bitmap.height);
    const count = { boxes: 0, values: 0 };
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (r > 120 && b > 120 && g < 60) count.boxes++;
      if (g > 120 && r < 60 && b < 60) count.values++;
    }
    return count;
  }, png.toString("base64"));
}

/** What the strip shows now, and where everything around it is. */
const layout = (page) => page.evaluate(() => {
  const names = document.querySelector("nav:has(a[href*='market=sp-500'])");
  const strip = names.parentElement.getBoundingClientRect();
  const heading = document.querySelector("h1").getBoundingClientRect();
  const tape = document.querySelector("tv-ticker-tape");
  const top = document.elementFromPoint(strip.left + strip.width / 2, strip.top + strip.height / 2);
  return {
    names: Number(getComputedStyle(names).opacity),
    tape: tape !== null,
    takesClicks: tape !== null && top === tape,
    place: [strip.top, strip.height, heading.top].map(Math.round).join(" "),
    box: { x: strip.left, y: strip.top, width: strip.width, height: strip.height },
  };
});

const CASES = {
  slow: { script: 1200, data: 2500 },
  failed: { data: null },
  blocked: { blocked: true },
};

/** The names stay whole until the widget has values. Then they swap, and nothing moves. */
export async function states(s) {
  for (const [name, options] of Object.entries(CASES)) {
    for (const [w, h] of name === "slow" ? [[390, 844], [1366, 768]] : [[390, 844]]) {
      await s.page(w, h, async (page, context) => {
        await withStandIn(context, options);
        const reader = await s.browser.newPage();
        try {
          await page.goto(s.base, { waitUntil: "commit" });
          await page.waitForSelector("nav a[href*='market=sp-500']");
          // The browser paints nothing before the styles are there, but it would measure.
          await page.waitForFunction(() => [...document.querySelectorAll("link[rel=stylesheet]")].every((link) => link.sheet));
          await page.evaluate(() => document.fonts.ready.then(() => null));
          const start = await layout(page);
          const moved = [];
          const overlaps = [];
          let swapped = null;
          let loaded = false;
          let gone = false;
          let shots = 0;
          // `failed` waits for the 15 s after which the site gives up.
          const until = Date.now() + { slow: 12_000, failed: 20_000, blocked: 4000 }[name];
          while (Date.now() < until && !swapped && !gone) {
            const now = await layout(page);
            const seen = await colors(reader, await page.screenshot({ clip: now.box }));
            const after = await layout(page);
            shots++;
            if (now.place !== start.place) moved.push(now.place);
            gone = loaded && !now.tape;
            loaded ||= now.tape;
            // A swap during the screenshot is judged on the next one.
            if (now.names !== after.names) continue;
            if (now.names === 1 && (seen.boxes > 0 || seen.values > 0)) overlaps.push(JSON.stringify(seen));
            if (now.names === 0) swapped = { ...seen, takesClicks: now.takesClicks };
            if (loaded && shots % 5 === 0) await s.shot(page, `ticker-${name}-${w}-loading`, { clip: { x: 0, y: 0, width: w, height: 300 } });
            await page.waitForTimeout(120);
          }
          await s.shot(page, `ticker-${name}-${w}-end`, { clip: { x: 0, y: 0, width: w, height: 300 } });
          s.check(overlaps.length === 0, `${w}px ticker ${name}: nothing of the widget over the names, in ${shots} screenshots ${overlaps[0] ?? ""}`);
          s.check(moved.length === 0, `${w}px ticker ${name}: nothing moves ${start.place} ${moved[0] ?? ""}`);
          if (name === "slow") s.check(swapped?.values > 0 && swapped.boxes === 0 && swapped.takesClicks, `${w}px ticker ${name}: then the values are in their place ${JSON.stringify(swapped)}`);
          else s.check(!swapped && (name === "blocked" ? !loaded : loaded && gone), `${w}px ticker ${name}: the names stay and the widget is gone`);
        } finally {
          await reader.close();
        }
      });
    }
  }
}

/** TradingView's script comes in one language: the site's. Changing it on `/` loads the page again. */
export async function language(s) {
  await s.page(1366, 768, async (page, context) => {
    const asked = [];
    page.on("request", (request) => TV.test(request.url()) && asked.push(new URL(request.url()).pathname));
    await withStandIn(context);
    await s.open(page, "/");
    await page.waitForSelector("tv-ticker-tape", { state: "attached" });
    await page.locator("header button[aria-pressed=false]:visible").first().click();
    await page.waitForFunction((was) => document.documentElement.lang !== was, s.lang === "pt" ? "pt-BR" : "en");
    await page.waitForSelector("tv-ticker-tape", { state: "attached" });
    const own = { en: "/w/en/tv-ticker-tape.js", pt: "/w/br/tv-ticker-tape.js" };
    s.check(asked.join(" ") === `${own[s.lang]} ${own[s.lang === "pt" ? "en" : "pt"]}`, `ticker: the widget is in the site's language, before and after the switch ${asked.join(" ")}`);
  });
}

/** The widget is only ever in a document that was loaded as `/`, with the CSP that allows it. */
export async function documents(s) {
  for (const from of ["/docs", "/trade"]) {
    await s.page(1366, 768, async (page, context) => {
      await withStandIn(context);
      await page.addInitScript(() => { window.documentId = Math.random(); });
      const allowed = {};
      page.on("response", (response) => {
        if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) allowed[new URL(response.url()).pathname] = /tradingview/.test(response.headers()["content-security-policy"] ?? "");
      });
      const state = async () => {
        await page.waitForLoadState("load");
        return page.evaluate(() => ({ id: window.documentId, clean: !customElements.get("tv-ticker-tape") && !performance.getEntriesByType("resource").some((e) => /tradingview/.test(e.name)) }));
      };
      const tape = () => page.waitForSelector("tv-ticker-tape", { state: "attached" }).then(() => true, () => false);
      await s.open(page, from);
      const first = await state();
      await page.locator('header a[href="/"]').click();
      await page.waitForURL(`${s.base}/`);
      const there = await tape();
      const home = await state();
      s.check(first.clean && !allowed[from] && there && home.id !== first.id && allowed["/"], `${from} to /: a new document, with the widget and the CSP that allows it`);
      await page.goBack();
      await page.waitForURL(s.base + from);
      s.check((await state()).clean, `back to ${from}: no TradingView`);
      await page.goForward();
      await page.waitForURL(`${s.base}/`);
      s.check(await tape(), "forward to /: the widget is there");
      await page.locator('header nav a[href="/trade"]').first().click();
      await page.waitForURL(`${s.base}/trade`);
      const trade = await state();
      s.check(trade.clean && !allowed["/trade"], "/ to /trade: a new document, without TradingView");
    });
  }
}

/** TradingView's own widget: it still fires its event, paints values, and keeps its attribution. */
export async function realWidget(s) {
  await s.page(390, 844, async (page) => {
    // The widget's shadow roots are closed; the check keeps them to look inside. The site never does.
    await page.addInitScript(() => {
      const roots = new WeakMap();
      const attach = Element.prototype.attachShadow;
      Element.prototype.attachShadow = function (init) {
        const root = attach.call(this, init);
        roots.set(this, root);
        return root;
      };
      window.tapeText = () => {
        const read = (node) => [...node.childNodes].map((c) => (c.nodeType === 3 ? c.data : c.nodeType === 1 && c.tagName !== "STYLE" ? (roots.has(c) ? read(roots.get(c)) : "") + read(c) : "")).join(" ");
        return read(document.querySelector("tv-ticker-tape").parentElement);
      };
    });
    let ready = false;
    for (let i = 0; i < 3 && !ready; i++) {
      await s.open(page, "/");
      ready = await page.waitForFunction(() => document.querySelector("tv-ticker-tape")?.closest("[inert]") === null, null, { timeout: 16_000 }).then(() => true, () => false);
    }
    const text = ready ? await page.evaluate(() => window.tapeText()) : "";
    const comma = s.lang === "pt" ? /\d,\d+%/ : /\d\.\d+%/;
    s.check(ready && comma.test(text) && /TradingView/.test(text), `TradingView's own widget shows values and its attribution${ready ? "" : ": no data in 3 loads. Is TradingView reachable from here?"}`);
    await s.shot(page, "real-widget-390", { clip: { x: 0, y: 0, width: 390, height: 300 } });
  });
}
