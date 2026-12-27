// Checks the built site: run `npm run build` first, then `npm run test:csp`.
// Starts `next start` on a free 127.0.0.1 port and asks every page twice. Each
// answer must carry its own CSP nonce, that nonce must be on every <script> of the
// page, and the static security headers of next.config.ts must be there. Only / may allow
// TradingView. Prints no CSP: it holds the configured RPC hosts.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";

const HEADERS = {
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), bluetooth=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()",
};

const manifest = JSON.parse(readFileSync(".next/server/app-paths-manifest.json", "utf8"));
const pages = Object.keys(manifest)
  .filter((key) => key.endsWith("/page") && !key.startsWith("/_"))
  .map((key) => key.slice(0, -"/page".length) || "/")
  .sort();

const port = await new Promise((resolve) => {
  const probe = createServer().listen(0, "127.0.0.1", () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  stdio: ["ignore", "ignore", "inherit"],
});

const failures = [];
const check = (ok, message) => ok || failures.push(message);

function checkHeaders(where, response) {
  for (const [name, value] of Object.entries(HEADERS)) check(response.headers.get(name) === value, `${where}: ${name} changed`);
  check(!response.headers.has("x-powered-by"), `${where}: x-powered-by is sent`);
}

try {
  const deadline = Date.now() + 60_000;
  while (!(await fetch(`${base}/icons/apple-icon.png`).then((r) => r.ok, () => false))) {
    if (server.exitCode !== null || Date.now() > deadline) throw new Error("next start did not answer");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  const nonces = new Set();
  let answers = 0;
  let asset;
  for (const [path, status] of [...pages.map((page) => [page, 200]), ["/no-such-page", 404]]) {
    const counts = [];
    for (let i = 0; i < 2; i++) {
      const response = await fetch(base + path);
      const html = await response.text();
      check(response.status === status, `${path}: status ${response.status}`);
      checkHeaders(path, response);
      const scriptSrc = response.headers.get("content-security-policy")?.match(/script-src ([^;]*)/)?.[1] ?? "";
      const csp = response.headers.get("content-security-policy") ?? "";
      check(path === "/" || !csp.includes("tradingview"), `${path}: TradingView is allowed`);
      const nonce = scriptSrc.match(/'nonce-([^']+)'/)?.[1];
      check(nonce, `${path}: no nonce in script-src`);
      check(scriptSrc === `'self' 'nonce-${nonce}' 'strict-dynamic'`, `${path}: script-src is not strict`);
      nonces.add(nonce);
      answers++;
      const scripts = html.match(/<script\b[^>]*>/g) ?? [];
      check(scripts.length > 0, `${path}: no <script> found`);
      const bare = scripts.filter((tag) => !tag.includes(` nonce="${nonce}"`));
      check(bare.length === 0, `${path}: ${bare.length} of ${scripts.length} scripts without the nonce`);
      asset ??= html.match(/\/_next\/static\/[^"]+\.js/)?.[0];
      counts.push(scripts.length);
    }
    console.log(`${path}  ${status}  scripts with the nonce: ${counts.join(", ")}`);
  }
  check(nonces.size === answers, `${answers} answers but ${nonces.size} different nonces`);

  check(asset, "no static script found");
  const response = await fetch(base + asset);
  check(response.ok, `static script: status ${response.status}`);
  checkHeaders("static script", response);
  console.log(`${nonces.size} different nonces in ${answers} answers`);
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error([...new Set(failures)].join("\n"));
  process.exit(1);
}
console.log("ok - CSP nonce and security headers");
