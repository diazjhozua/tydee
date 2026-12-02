import { DefaultPage } from "@/lib/types/me";

export const DEFAULT_PAGE_OPTIONS = [
  {
    value: "Home",
    label: "Home",
    description: "Your monthly spend, envelopes, and recent activity.",
    href: "/app",
  },
  {
    value: "LogExpense",
    label: "Log expense",
    description: "The expense form and everything you logged today.",
    href: "/log-expense",
  },
] as const satisfies ReadonlyArray<{
  value: DefaultPage;
  label: string;
  description: string;
  href: string;
}>;

export function defaultPagePath(defaultPage: DefaultPage | null | undefined): string {
  return defaultPage === "LogExpense" ? "/log-expense" : "/app";
}

const SAFE_BASE = new URL("https://tydee.invalid");

// Raw C0 controls, DEL, and backslash. WHATWG parsing drops tab, LF, and CR and reads a backslash as "/", so each
// can turn "/\t/host" into the protocol-relative "//host".
const UNSAFE_CHARS = /[\u0000-\u001F\u007F\\]/;

/**
 * Only same-origin relative paths are safe to send a user to. The proxy writes
 * `next` itself, but a hand-crafted `/login?next=...` must not become an open
 * redirect. Callers navigate to the normalized return value, so the "//" check
 * runs on it: dot-segment removal can turn "/.//host" into a pathname that starts
 * with "//", which a URL parser resolves to another host.
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || UNSAFE_CHARS.test(next)) {
    return null;
  }
  const url = new URL(next, SAFE_BASE);
  const path = `${url.pathname}${url.search}${url.hash}`;
  if (path.startsWith("//") || path === "/") {
    return null;
  }
  return path;
}
