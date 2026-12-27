// src/proxy.ts itself. What Next.js does with the nonce needs a built server:
// `npm run test:csp` (scripts/check-csp.mjs).
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const NONCE = /'nonce-([^']+)'/;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("proxy", () => {
  it("sends one nonce in the response CSP and hands the same one to Next.js", () => {
    const { headers } = proxy(new NextRequest("https://niaraglobal.com/trade"));
    const csp = headers.get("content-security-policy");
    const nonce = csp?.match(NONCE)?.[1];
    expect(nonce).toBeTruthy();
    // NextResponse.next({ request: { headers } }) carries the request headers this way.
    expect(headers.get("x-middleware-request-content-security-policy")).toBe(csp);
    expect(headers.get("x-middleware-request-x-nonce")).toBe(nonce);
  });

  it("replaces a CSP or nonce the client sends", () => {
    const { headers } = proxy(
      new NextRequest("https://niaraglobal.com/", {
        headers: { "Content-Security-Policy": "script-src 'nonce-evil'", "x-nonce": "evil" },
      }),
    );
    expect(headers.get("x-middleware-request-content-security-policy")).not.toContain("evil");
    expect(headers.get("x-middleware-request-x-nonce")).not.toBe("evil");
  });

  it("allows TradingView only on /, and only with the switch on", async () => {
    const cspOf = async (value: string, path: string) => {
      vi.resetModules();
      vi.stubEnv("NEXT_PUBLIC_TRADINGVIEW_TICKER", value);
      const { proxy } = await import("@/proxy");
      return proxy(new NextRequest(`https://niaraglobal.com${path}`)).headers.get("content-security-policy") ?? "";
    };
    expect(await cspOf("on", "/")).toContain("frame-src https://widgets.tradingview-widget.com");
    expect(await cspOf("on", "/?ref=x")).toContain("tradingview");
    for (const path of ["/trade", "/trade?market=dax", "/docs", "/profile", "/pilot", "//"]) {
      expect(await cspOf("on", path), path).not.toContain("tradingview");
    }
    for (const value of ["", "off", "true", "1", "ON"]) expect(await cspOf(value, "/"), value).not.toContain("tradingview");
  });

  it("never repeats a nonce", () => {
    const nonces = Array.from(
      { length: 50 },
      () => proxy(new NextRequest("https://niaraglobal.com/")).headers.get("content-security-policy")?.match(NONCE)?.[1],
    );
    expect(new Set(nonces).size).toBe(50);
  });
});
