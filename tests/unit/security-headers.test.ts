import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config.js";
import vercel from "../../vercel.json";

// vercel.json repeats some headers from next.config.js; two values for one header must not drift apart.
describe("security headers", () => {
  it("vercel.json agrees with next.config.js", async () => {
    const rules = await (nextConfig as unknown as { headers: () => Promise<{ headers: { key: string; value: string }[] }[]> }).headers();
    const rule = rules[0];
    const app = Object.fromEntries(rule!.headers.map((h) => [h.key, h.value]));
    const repeated = vercel.headers.flatMap((b) => b.headers).filter((h) => h.key in app);
    expect(repeated.length).toBeGreaterThan(0);
    for (const h of repeated) expect({ [h.key]: h.value }).toEqual({ [h.key]: app[h.key] });
  });
});
