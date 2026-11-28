import { describe, expect, it, vi } from "vitest";
import { getProjectWorkspaceDetails } from "@/lib/project/actions";

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => {
  const query: any = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => ({ data: null, error: { message: "connection reset" } }),
  };
  return { createClient: () => ({ from: () => query }) };
});

describe("project workspace", () => {
  it("reports a failed read instead of a missing project", async () => {
    await expect(getProjectWorkspaceDetails("11111111-1111-1111-1111-111111111111")).rejects.toThrow("Could not load your data.");
  });
});
