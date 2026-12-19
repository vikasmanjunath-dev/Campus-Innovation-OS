import { describe, it, expect } from "vitest";
import { z } from "zod";
import "@/lib/validation/zod-config";

describe("zod config", () => {
  it("turns off the new Function fast path the content policy forbids", () => {
    expect(z.config().jitless).toBe(true);
  });

  it("still validates with the fast path off", () => {
    const schema = z.object({ name: z.string().min(2) });
    expect(schema.safeParse({ name: "ok" }).success).toBe(true);
    expect(schema.safeParse({ name: "x" }).success).toBe(false);
  });
});
