import { describe, it, expect } from "vitest";
import { env } from "@/lib/env";

describe("Environment schema configuration", () => {
  it("provides valid default URL for Supabase in test/build environments", () => {
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined();
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toContain("http");
  });

  it("provides valid default anon key placeholder", () => {
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined();
    expect(env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length).toBeGreaterThan(0);
  });
});
