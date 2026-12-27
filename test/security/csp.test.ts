import { describe, expect, it } from "vitest";
import { TAPE_ORIGIN } from "@/lib/landing/tradingview";
import { WALLETCONNECT_SOURCES, buildCsp, originOf, wsOriginOf } from "@/lib/security/csp";

const directive = (csp: string, name: string) =>
  csp
    .split("; ")
    .find((d) => d === name || d.startsWith(`${name} `))
    ?.split(" ")
    .slice(1);

describe("CSP", () => {
  const connect = ["https://api.niaraglobal.com", "https://abc.supabase.co", "https://api.devnet.solana.com", "wss://api.devnet.solana.com"];
  const prod = buildCsp({ nonce: "abc123", dev: false, connect });
  const dev = buildCsp({ nonce: "abc123", dev: true, connect });

  it("production scripts: nonce + strict-dynamic, no unsafe-eval or unsafe-inline", () => {
    expect(directive(prod, "script-src")).toEqual(["'self'", "'nonce-abc123'", "'strict-dynamic'"]);
    expect(prod).not.toContain("unsafe-eval");
    expect(directive(prod, "script-src")).not.toContain("'unsafe-inline'");
  });

  it("development adds only unsafe-eval (React debugging) and no upgrade-insecure-requests", () => {
    expect(directive(dev, "script-src")).toContain("'unsafe-eval'");
    expect(dev).not.toContain("upgrade-insecure-requests");
    expect(prod).toContain("upgrade-insecure-requests");
  });

  it("connect-src is exactly self plus the given origins", () => {
    expect(directive(prod, "connect-src")).toEqual(["'self'", ...connect]);
  });

  it("cannot be framed and cannot load plugins or frames", () => {
    expect(directive(prod, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(prod, "object-src")).toEqual(["'none'"]);
    expect(directive(prod, "frame-src")).toEqual(["'none'"]);
    expect(directive(prod, "base-uri")).toEqual(["'self'"]);
  });

  it("derives origins safely", () => {
    expect(originOf("https://api.niaraglobal.com/v1/markets")).toBe("https://api.niaraglobal.com");
    expect(originOf("")).toBeNull();
    expect(originOf(undefined)).toBeNull();
    expect(originOf("javascript:alert(1)")).toBeNull();
    expect(originOf("not a url")).toBeNull();
    expect(wsOriginOf("https://api.devnet.solana.com")).toBe("wss://api.devnet.solana.com");
    expect(wsOriginOf("http://127.0.0.1:8899")).toBe("ws://127.0.0.1:8900");
  });

  it("adds TradingView's one host, as a frame, only when asked, and leaves the rest as it was", () => {
    expect(prod).not.toContain("tradingview");
    const tv = buildCsp({ nonce: "abc123", dev: false, connect, tradingView: true });
    expect(tv).toBe(prod.replace("frame-src 'none'", `frame-src ${TAPE_ORIGIN}`));
    const both = buildCsp({ nonce: "abc123", dev: false, connect, walletConnect: true, tradingView: true });
    expect(directive(both, "frame-src")).toEqual([...WALLETCONNECT_SOURCES.frame, TAPE_ORIGIN]);
  });

  it("adds the WalletConnect hosts only when enabled", () => {
    expect(prod).not.toContain("walletconnect");
    const wc = buildCsp({ nonce: "abc123", dev: false, connect, walletConnect: true });
    expect(directive(wc, "connect-src")).toEqual(["'self'", ...connect, ...WALLETCONNECT_SOURCES.connect]);
    expect(directive(wc, "frame-src")).toEqual([...WALLETCONNECT_SOURCES.frame]);
    expect(directive(wc, "font-src")).toEqual(["'self'", "https://fonts.reown.com"]);
    // still strict where it matters
    expect(directive(wc, "script-src")).toEqual(["'self'", "'nonce-abc123'", "'strict-dynamic'"]);
    expect(directive(wc, "frame-ancestors")).toEqual(["'none'"]);
    expect(wc).not.toContain(" * ");
  });
});
