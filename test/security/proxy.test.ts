// src/proxy.ts itself. What Next.js does with the nonce needs a built server:
// `npm run test:csp` (scripts/check-csp.mjs).
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const NONCE = /'nonce-([^']+)'/;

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

  it("never repeats a nonce", () => {
    const nonces = Array.from(
      { length: 50 },
      () => proxy(new NextRequest("https://niaraglobal.com/")).headers.get("content-security-policy")?.match(NONCE)?.[1],
    );
    expect(new Set(nonces).size).toBe(50);
  });
});
