// The packages behind WalletConnect that package.json "overrides" moves past the
// versions they pin, loaded for real and exercised offline. The verdicts in
// fixtures/reown-frame-events.json were recorded with the zod 3.22.4 that
// @reown/appkit-wallet pins, and hold for the copy this repository had.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";

type SafeParse = (value: unknown) => { success: boolean; data?: unknown };
type FrameSchemas = Record<"appEvent" | "frameEvent", { safeParse: SafeParse }>;
type FrameCase = { side: keyof FrameSchemas; event: unknown; accepted: boolean; data?: unknown };

/** The root of a package, as seen by the package at `from`. */
function packageRoot(from: string, name: string): string {
  for (const dir of createRequire(join(from, "package.json")).resolve.paths(name) ?? []) {
    try {
      readFileSync(join(dir, name, "package.json"));
      return join(dir, name);
    } catch {}
  }
  throw new Error(`${name} not found from ${from}`);
}

const load = (...path: string[]) => import(/* @vite-ignore */ pathToFileURL(join(...path)).href);

function expectAtLeast(root: string, min: string) {
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  const [a, b] = [version, min].map((v) => v.split(".").map(Number));
  const i = a.findIndex((n, k) => n !== b[k]);
  expect(i === -1 || a[i] > b[i], `${root}: ${version} is older than ${min}`).toBe(true);
}

const repo = fileURLToPath(new URL("../..", import.meta.url));
const provider = packageRoot(repo, "@walletconnect/ethereum-provider");
const appkit = packageRoot(provider, "@reown/appkit");
const wallet = packageRoot(appkit, "@reown/appkit-wallet");
const utils = packageRoot(appkit, "@reown/appkit-utils");
const cdp = packageRoot(packageRoot(utils, "@base-org/account"), "@coinbase/cdp-sdk");

/** The packages that import es-toolkit/compat, once per package that brings them in. */
const compatUsers = [provider, appkit, utils, packageRoot(appkit, "@reown/appkit-controllers")].flatMap((from) => {
  const universal = packageRoot(from, "@walletconnect/universal-provider");
  return [universal, packageRoot(packageRoot(universal, "@walletconnect/sign-client"), "@walletconnect/core")];
});

// These packages are thousands of small files. From a slow disk their first read alone takes
// longer than a test may, so they load here, before the tests start. Each keeps its own promise:
// a package that does not load fails only the tests that use it.
// W3mFrame looks for a window once, while it loads, so it goes first and with one in place.
vi.stubGlobal("window", new EventTarget());
const frame = load(wallet, "dist/esm/src/W3mFrame.js");
await Promise.allSettled([frame]);
vi.unstubAllGlobals();
const loading = {
  compat: compatUsers.map(async (root) => ({ root, compat: createRequire(join(root, "package.json"))("es-toolkit/compat") })),
  frameSchema: load(wallet, "dist/esm/src/W3mFrameSchema.js") as Promise<{ W3mFrameSchema: FrameSchemas }>,
  frame,
  cdp: load(cdp, "_esm/index.js") as Promise<{ CreatePolicyBodySchema: { safeParse: SafeParse } }>,
  provider: import("@walletconnect/ethereum-provider"),
};
await Promise.allSettled(Object.values(loading).flat());

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("every copy the wallet packages resolve is a fixed one", () => {
  it("zod and semver", () => {
    for (const root of [wallet, cdp]) expectAtLeast(packageRoot(root, "zod"), "4.6.6");
    expectAtLeast(packageRoot(appkit, "semver"), "7.8.6");
  });

  it("es-toolkit, with the two functions WalletConnect imports from es-toolkit/compat", async () => {
    expect(loading.compat).toHaveLength(8);
    for (const { root, compat } of await Promise.all(loading.compat)) {
      expectAtLeast(packageRoot(root, "es-toolkit"), "1.53.1");
      const { isEqual, merge } = compat;
      expect(isEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true);
      expect(isEqual({ a: [1] }, { a: [2] })).toBe(false);
      expect(merge({ eip155: { chains: ["1"] } }, { eip155: { methods: ["m"] } })).toEqual({
        eip155: { chains: ["1"], methods: ["m"] },
      });
    }
  });
});

describe("@reown/appkit-wallet with zod 4", () => {
  const schemas = async () => (await loading.frameSchema).W3mFrameSchema;

  it("gives the same verdicts and output as with zod 3", async () => {
    const cases = JSON.parse(readFileSync(new URL("./fixtures/reown-frame-events.json", import.meta.url), "utf8")) as FrameCase[];
    const s = await schemas();
    expect(cases.some((c) => c.accepted) && cases.some((c) => !c.accepted)).toBe(true);
    for (const c of cases) {
      const result = s[c.side].safeParse(c.event);
      expect(result.success, JSON.stringify(c.event)).toBe(c.accepted);
      if (c.accepted) expect(result.data, JSON.stringify(c.event)).toEqual(c.data ?? c.event);
    }
  });

  // zod 4 wants a z.any() key to be present; zod 3 did not. All three are messages of
  // Reown's embedded email/social wallet, which the next test shows is not loaded.
  it("known difference: a missing z.any() key is refused", async () => {
    const s = await schemas();
    for (const method of ["wallet_getAssets", "wallet_revokePermissions"]) {
      expect(s.appEvent.safeParse({ type: "@w3m-app/RPC_REQUEST", payload: { method } }).success).toBe(false);
    }
    const success = { type: "@w3m-frame/RPC_REQUEST_SUCCESS" };
    expect(s.frameEvent.safeParse(success).success).toBe(false);
    expect(s.frameEvent.safeParse({ ...success, payload: undefined }).success).toBe(true);
  });

  it("the provider opens appkit/core, which never starts the embedded wallet", () => {
    const providerSource = readFileSync(join(provider, "dist/index.js"), "utf8");
    expect(providerSource).toMatch(/import\("@reown\/appkit\/core"\)/);
    expect(providerSource).not.toMatch(/import\("@reown\/appkit"\)/);
    expect(readFileSync(join(appkit, "dist/esm/exports/core.js"), "utf8")).toMatch(/client\/appkit-core\.js/);
    for (const file of ["appkit-core.js", "appkit-base-client.js"]) {
      const source = readFileSync(join(appkit, "dist/esm/src/client", file), "utf8");
      expect(source, file).not.toMatch(/W3mFrameProvider|createAuthProvider\(/);
    }
  });

  it("W3mFrame delivers a valid message and logs a malformed one", async () => {
    const window = new EventTarget();
    vi.stubGlobal("window", window);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { W3mFrame } = await loading.frame;
    const received: unknown[] = [];
    new W3mFrame({ projectId: "test" }).events.onFrameEvent((e: unknown) => received.push(e));
    for (const payload of [{ token: "t" }, { token: 1 }]) {
      window.dispatchEvent(new MessageEvent("message", { data: { type: "@w3m-frame/SESSION_UPDATE", payload } }));
    }
    expect(received).toEqual([{ type: "@w3m-frame/SESSION_UPDATE", payload: { token: "t" } }]);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe("@coinbase/cdp-sdk with zod 4", () => {
  // Same verdicts as cdp-sdk 1.62.0 with zod 3.25.76, the versions this repository had.
  it("policy schemas load and validate", async () => {
    const { CreatePolicyBodySchema: schema } = await loading.cdp;
    const policy = (criterion: object) => ({
      scope: "account",
      description: "Test policy",
      rules: [{ action: "accept", operation: "signEvmTransaction", criteria: [criterion] }],
    });
    const good = policy({ type: "evmAddress", addresses: [`0x${"ab".repeat(20)}`], operator: "in" });
    expect(schema.safeParse(good)).toEqual({ success: true, data: good });
    expect(schema.safeParse(policy({ type: "ethValue", ethValue: "1000", operator: "<=" })).success).toBe(true);
    for (const bad of [
      policy({ type: "evmAddress", addresses: ["0x12"], operator: "in" }),
      policy({ type: "ethValue", ethValue: "1.5", operator: "<=" }),
      policy({ type: "nope" }),
      { ...good, scope: "nope" },
      { ...good, rules: [] },
      { ...good, rules: Array(101).fill(good.rules[0]) },
    ]) {
      expect(schema.safeParse(bad).success, JSON.stringify(bad).slice(0, 120)).toBe(false);
    }
  });
});

it("the provider the site connects through loads", async () => {
  const { EthereumProvider } = await loading.provider;
  expect(typeof EthereumProvider.init).toBe("function");
});
