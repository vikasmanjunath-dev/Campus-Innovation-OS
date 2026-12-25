// @vitest-environment node
import { describe, expect, it } from "vitest";
import { clientKey } from "@/lib/waitlist";

describe("waitlist rate-limit key", () => {
  const key = (h: Record<string, string>) => clientKey(new Headers(h));
  it("ignores addresses the caller prepends", () => {
    expect(key({ "x-forwarded-for": "1.1.1.1, 203.0.113.7" })).toBe("203.0.113.7");
    expect(key({ "x-forwarded-for": "9.9.9.9, 203.0.113.7" })).toBe("203.0.113.7");
  });
  it("prefers the proxy's own header", () => {
    expect(key({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.1.1.1" })).toBe("203.0.113.9");
    expect(key({})).toBe("local");
  });
});

describe("security headers", () => {
  it("are sent on every page", async () => {
    const config = (await import("@/next.config.js")).default;
    const rules = (await config.headers!()) as unknown as { headers: { key: string }[] }[];
    const sent = new Set(rules.flatMap((r) => r.headers.map((h) => h.key)));
    for (const name of [
      "Content-Security-Policy",
      "Strict-Transport-Security",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Cross-Origin-Opener-Policy",
    ]) {
      expect(sent, name).toContain(name);
    }
    expect(config.poweredByHeader).toBe(false);
  });
});
