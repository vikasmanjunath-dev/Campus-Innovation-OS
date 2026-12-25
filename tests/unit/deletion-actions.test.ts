import { describe, it, expect, vi, beforeEach } from "vitest";

let user: { id: string } | null = { id: "u1" };
const result = { data: null as unknown, error: null as null | { code?: string; message: string } };
vi.mock("@/lib/site", () => ({ isDemoMode: false }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
const chain: Record<string, unknown> = {};
for (const m of ["select", "insert", "delete", "eq", "order", "maybeSingle"]) chain[m] = () => chain;
chain.then = (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok);
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({ from: () => chain, auth: { getUser: async () => ({ data: { user } }) } }),
}));

import { getMyDeletionRequestAction, setDeletionRequestAction, listDeletionRequestsAction } from "@/lib/profile/deletion";

beforeEach(() => {
  user = { id: "u1" };
  result.data = null;
  result.error = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("deletion request actions", () => {
  it("returns the request date, or null when there is none", async () => {
    expect(await getMyDeletionRequestAction()).toBeNull();
    result.data = { created_at: "2026-12-01" };
    expect(await getMyDeletionRequestAction()).toBe("2026-12-01");
  });

  it("throws when the read fails instead of claiming there is no request", async () => {
    result.error = { message: "down" };
    await expect(getMyDeletionRequestAction()).rejects.toThrow("Could not load your data.");
  });

  it("asks a signed-out person to sign in", async () => {
    user = null;
    expect(await setDeletionRequestAction(true)).toEqual({ success: false, error: "Please sign in again." });
  });

  it("treats a repeated request as saved and other errors as failures", async () => {
    result.error = { code: "23505", message: "dup" };
    expect((await setDeletionRequestAction(true)).success).toBe(true);
    result.error = { code: "42501", message: "no" };
    expect((await setDeletionRequestAction(false)).success).toBe(false);
  });

  it("names a requester with no profile as Unnamed", async () => {
    result.data = [{ created_at: "2026-12-01", profile: null }];
    expect(await listDeletionRequestsAction()).toEqual([{ name: "Unnamed", created_at: "2026-12-01" }]);
  });
});
