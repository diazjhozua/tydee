import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

const ORIGIN = "https://tydee.diazjhozua.com";

/** A root request from a browser that already holds a session cookie, so the proxy takes the redirect branch. */
function rootRequest(next: string): NextRequest {
  return new NextRequest(`${ORIGIN}/?next=${encodeURIComponent(next)}`, {
    headers: { cookie: "refresh_token=session" },
  });
}

describe("proxy root redirect", () => {
  it("never sends a tab-smuggled next value to another origin", () => {
    const response = proxy(rootRequest("/\t/evil.example"));

    expect(response.headers.get("location")).toBe(`${ORIGIN}/app?open=1`);
  });

  it("never sends a dot-segment next value to another origin", () => {
    const response = proxy(rootRequest("/.//evil.example"));

    expect(response.headers.get("location")).toBe(`${ORIGIN}/app?open=1`);
  });

  it("still honors a same-origin next path", () => {
    const response = proxy(rootRequest("/accounts"));

    expect(response.headers.get("location")).toBe(`${ORIGIN}/accounts`);
  });
});
