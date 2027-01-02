// The browser checks: `npm run test:browsers`, after `npm run build`. The gate runs both.
//
//   npm run test:browsers                      every engine
//   npm run test:browsers -- firefox,webkit    only these
//
// Playwright's browsers must be installed once: npx playwright-core install chromium firefox webkit
// (on Linux, with their system libraries: add --with-deps). It also needs openssl, for the
// certificate of the local https server.
//
// Two sites are checked, each in English and in Portuguese. `off` is the build in .next. `on` is a
// copy of the working tree in .gate/, built here and deleted at the end, with the TradingView
// switch, a WhatsApp address, the links to the other products and pages that crash on purpose.
// Screenshots go to NIARA_SCREENS, if it is set.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BUILD_ENV } from "./build-env.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const COPIES = join(ROOT, ".gate");
const NEXT = join(ROOT, "node_modules/next/dist/bin/next");
// Not a real number: 555-01xx is reserved for fiction.
const CHAT = "https://wa.me/12025550123";

const CRASH = `"use client";
import { useEffect, useState } from "react";
export function Crash({ when }: { when: string }) {
  const [now, setNow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setNow(document.cookie.includes(when)), 200);
    return () => clearTimeout(timer);
  }, [when]);
  if (now) throw new Error("on purpose");
  return null;
}
`;

/** The changes that make the `on` copy: file → new content. Throws when the site no longer has the line it changes. */
export function crashingSite(read) {
  const change = (file, ...pairs) => {
    let text = read(file).replaceAll("\r\n", "\n");
    for (const [from, to] of pairs) {
      if (text.split(from).length !== 2) throw new Error(`${file} has no single "${from}": update scripts/check-browsers.mjs`);
      text = text.replace(from, () => to);
    }
    return [file, text];
  };
  return Object.fromEntries([
    change(
      "src/app/layout.tsx",
      ['import "./globals.css";', 'import "./globals.css";\nimport { Crash } from "./crash";'],
      ["  return (\n    <html", '  if ((await headers()).get("cookie")?.includes("crash=server")) throw new Error("on purpose");\n  return (\n    <html'],
      ["<AnnouncementBar />", '<Crash when="crash=browser" />\n            <AnnouncementBar />'],
    ),
    // This copy has a WhatsApp address. Its crash page goes without, to show the button's other state.
    change("src/app/global-error.tsx", ['import { ORB_WHATSAPP_URL } from "@/lib/landing/orb-link";\n', ""], ["function OrbButton() {\n", "const ORB_WHATSAPP_URL = null as string | null;\n\nfunction OrbButton() {\n"]),
    ["src/app/crash.tsx", CRASH],
    ["src/app/boom/page.tsx", 'import { Crash } from "../crash";\nexport default function Boom() {\n  return <Crash when="" />;\n}\n'],
    ["src/app/boom/server/page.tsx", 'export default function Boom(): never {\n  throw new Error("on purpose");\n}\n'],
  ]);
}

function copySite(name, changes = {}) {
  const site = join(COPIES, name);
  mkdirSync(site, { recursive: true });
  for (const entry of ["src", "public", "package.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs"]) cpSync(join(ROOT, entry), join(site, entry), { recursive: true });
  for (const [file, content] of Object.entries(changes)) {
    mkdirSync(dirname(join(site, file)), { recursive: true });
    writeFileSync(join(site, file), content);
  }
  // Tailwind skips what git ignores, and .gate is ignored.
  const css = join(site, "src/app/globals.css");
  writeFileSync(css, readFileSync(css, "utf8").replace('@import "tailwindcss";', '@import "tailwindcss";\n@source "..";'));
  return site;
}

const run = (args, options) => new Promise((done) => {
  let output = "";
  const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"], ...options });
  child.stdout.on("data", (data) => (output += data));
  child.stderr.on("data", (data) => (output += data));
  child.on("close", (code) => done({ code, output }));
});

const freePort = () => new Promise((done) => {
  const probe = createServer().listen(0, "127.0.0.1", () => {
    const { port } = probe.address();
    probe.close(() => done(port));
  });
});

function certificate(scratch) {
  const [key, cert] = [join(scratch, "key.pem"), join(scratch, "cert.pem")];
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "2", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost"], { stdio: "ignore", env: { ...process.env, MSYS_NO_PATHCONV: "1" } });
  return { key: readFileSync(key), cert: readFileSync(cert) };
}

/** `next start` for one build, with https in front of it. */
async function serve(site, tls) {
  const [port, httpsPort] = [await freePort(), await freePort()];
  const server = spawn(process.execPath, [NEXT, "start", "-H", "127.0.0.1", "-p", String(port)], { cwd: site, stdio: ["ignore", "ignore", "ignore"] });
  const proxy = createHttpsServer(tls, (incoming, outgoing) => {
    const headers = { ...incoming.headers, "x-forwarded-proto": "https" };
    const inner = request({ host: "127.0.0.1", port, path: incoming.url, method: incoming.method, headers }, (answer) => {
      outgoing.writeHead(answer.statusCode, answer.headers);
      answer.pipe(outgoing);
    });
    inner.on("error", () => outgoing.destroy());
    incoming.pipe(inner);
  });
  await new Promise((done) => proxy.listen(httpsPort, "127.0.0.1", done));
  const stop = () => {
    server.kill();
    proxy.closeAllConnections();
    proxy.close();
  };
  const deadline = Date.now() + 120_000;
  while (!(await fetch(`http://127.0.0.1:${port}/docs`).then((r) => r.ok, () => false))) {
    if (server.exitCode !== null || Date.now() > deadline) {
      stop();
      throw new Error(`next start did not answer in ${site}`);
    }
    await new Promise((done) => setTimeout(done, 250));
  }
  return { base: `https://localhost:${httpsPort}`, stop };
}

async function main() {
  const engines = process.argv[2]?.split(",") ?? ["chromium", "firefox", "webkit"];
  if (!existsSync(join(ROOT, ".next/BUILD_ID"))) {
    console.error("There is no build in .next: run `npm run build` first.");
    return 1;
  }
  const playwright = await import("playwright-core");
  const load = (file) => import(pathToFileURL(join(ROOT, "test/browser", file)).href);
  const [{ Session, webkitLauncher }, pages, overlays, ticker, errors, language] = await Promise.all(["lib.mjs", "pages.mjs", "overlays.mjs", "ticker.mjs", "errors.mjs", "language.mjs"].map(load));

  const whole = [pages.place, pages.panel, pages.hero, language.trading, overlays.dialog, overlays.notice, overlays.menu, overlays.orderForm];
  const withTicker = [pages.hero, function link(s) { return pages.link(s, CHAT); }, ticker.states, ticker.language, overlays.menu, errors.pageError];
  // [site, language, checks]. What does not depend on the language runs once, in English.
  const sessions = [
    ["off", "en", [language.choice, language.amounts, ...whole, pages.strip, pages.animatedOrb]],
    ["off", "pt", whole],
    ["on", "en", [...withTicker, pages.strip, ticker.documents, overlays.dialog, errors.layoutError]],
    ["on", "pt", withTicker],
  ];

  const scratch = mkdtempSync(join(tmpdir(), "niara-browsers-"));
  const servers = {};
  const failures = [];
  let passed = 0;
  try {
    rmSync(COPIES, { recursive: true, force: true });
    const copy = copySite("on", crashingSite((file) => readFileSync(join(ROOT, file), "utf8")));
    const links = { NEXT_PUBLIC_REGISTER_URL: "https://register.example.com", NEXT_PUBLIC_SMES_URL: "https://smes.example.com", NEXT_PUBLIC_WALLET_URL: "https://wallet.example.com" };
    const start = Date.now();
    const { code, output } = await run([NEXT, "build"], { cwd: copy, env: { ...process.env, ...BUILD_ENV, ...links, NEXT_PUBLIC_TRADINGVIEW_TICKER: "on", NEXT_PUBLIC_AI_WHATSAPP_URL: CHAT } });
    console.log(`build on: ${code === 0 ? "ok" : "FAILED"}, ${Math.round((Date.now() - start) / 1000)} s`);
    if (code !== 0) throw new Error(output);
    const tls = certificate(scratch);
    for (const [name, site] of [["off", ROOT], ["on", copy]]) servers[name] = await serve(site, tls);

    // One engine at a time: together they starve each other on a small machine, and time out.
    for (const engine of engines) {
      const executablePath = engine === "webkit" ? webkitLauncher() : undefined;
      if (executablePath) process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "1";
      const browser = await playwright[engine].launch({ executablePath });
      try {
        for (const [build, lang, checks] of sessions) {
          const session = new Session({ engine, browser, base: servers[build].base, build, lang, screens: process.env.NIARA_SCREENS });
          const list = engine === "chromium" && build === "on" ? [...checks, ticker.realWidget] : checks;
          for (const check of list) {
            const start = Date.now();
            try {
              await check(session);
            } catch (error) {
              session.check(false, `${check.name} stopped: ${String(error?.message ?? error).split("\n").slice(0, 4).join(" ")}`);
            }
            console.log(`--   ${engine} ${build} ${lang} ${check.name}: ${Math.round((Date.now() - start) / 1000)} s`);
          }
          passed += session.passed;
          failures.push(...session.failures.map((failure) => `${engine} ${build} ${lang} ${failure}`));
        }
      } finally {
        await browser.close();
      }
    }
  } catch (error) {
    failures.push(String(error?.message ?? error));
  } finally {
    for (const server of Object.values(servers)) server.stop();
    rmSync(scratch, { recursive: true, force: true });
    rmSync(COPIES, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }
  console.log(`\nbrowsers: ${passed} checks passed, ${failures.length} failed (${engines.join(", ")})`);
  for (const failure of failures) console.error(`FAILED ${failure}`);
  return failures.length === 0 && passed > 0 ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(await main());
