import { describe, expect, it } from "vitest";
import { defaultPagePath, safeNextPath } from "@/lib/utils/defaultPage";

describe("defaultPagePath", () => {
  it("sends LogExpense to the log page", () => {
    expect(defaultPagePath("LogExpense")).toBe("/log-expense");
  });

  it("sends Home and unset preferences to the dashboard", () => {
    expect(defaultPagePath("Home")).toBe("/app");
    expect(defaultPagePath(null)).toBe("/app");
    expect(defaultPagePath(undefined)).toBe("/app");
  });
});

describe("safeNextPath", () => {
  it("accepts a same-origin path", () => {
    expect(safeNextPath("/accounts")).toBe("/accounts");
    expect(safeNextPath("/recurring/abc?tab=1")).toBe("/recurring/abc?tab=1");
  });

  it("rejects empty, root, absolute, protocol-relative, and backslash paths", () => {
    expect(safeNextPath(null)).toBeNull();
    expect(safeNextPath("")).toBeNull();
    expect(safeNextPath("/")).toBeNull();
    expect(safeNextPath("https://evil.example")).toBeNull();
    expect(safeNextPath("//evil.example")).toBeNull();
    expect(safeNextPath("/\\evil.example")).toBeNull();
  });

  it("rejects tab, newline, and carriage return after the leading slash", () => {
    expect(safeNextPath("/\t/evil.example")).toBeNull();
    expect(safeNextPath("/\n/evil.example")).toBeNull();
    expect(safeNextPath("/\r/evil.example")).toBeNull();
  });

  it("rejects other C0 control characters and DEL anywhere in the value", () => {
    expect(safeNextPath("/\u0000accounts")).toBeNull();
    expect(safeNextPath("/accounts\u0007")).toBeNull();
    expect(safeNextPath("/accounts\u007f")).toBeNull();
    expect(safeNextPath("/accounts?q=\t")).toBeNull();
  });

  it("rejects a backslash anywhere in the value", () => {
    expect(safeNextPath("/accounts\\x")).toBeNull();
  });

  it("rejects a path that normalizes to the root", () => {
    expect(safeNextPath("/?")).toBeNull();
  });

  it("returns the normalized same-origin path", () => {
    expect(safeNextPath("/my accounts")).toBe("/my%20accounts");
    expect(safeNextPath("/café")).toBe("/caf%C3%A9");
    expect(safeNextPath("/../accounts")).toBe("/accounts");
    expect(safeNextPath("/recurring/abc?tab=a b#top")).toBe("/recurring/abc?tab=a%20b#top");
  });

  it("keeps an encoded tab as inert path text", () => {
    expect(safeNextPath("/%09/evil.example")).toBe("/%09/evil.example");
  });

  it("rejects dot segments that normalize to a protocol-relative path", () => {
    expect(safeNextPath("/.//evil.example")).toBeNull();
    expect(safeNextPath("/..//evil.example")).toBeNull();
    expect(safeNextPath("/%2e//evil.example")).toBeNull();
    expect(safeNextPath("/%2e%2e//evil.example")).toBeNull();
    expect(safeNextPath("/.//")).toBeNull();
  });

  it("rejects a normalized path the proxy could not parse as a URL", () => {
    expect(safeNextPath("/.//a b")).toBeNull();
  });
});
