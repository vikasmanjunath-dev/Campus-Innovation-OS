import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/site", () => ({ isDemoMode: true }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => { throw new Error("must not be called in demo mode"); } }));

import { requestPasswordResetAction, updatePasswordAction, getMembershipStatusAction, getMyDepartmentNameAction } from "@/lib/auth/password";

describe("requestPasswordResetAction", () => {
  it("rejects a malformed address before doing anything", async () => {
    const r = await requestPasswordResetAction("not-an-email");
    expect(r.success).toBe(false);
    expect(r.error).toMatch(/valid email/);
  });

  it("answers success for a valid address without touching the server in demo mode", async () => {
    expect(await requestPasswordResetAction("  a@b.edu ")).toEqual({ success: true });
  });
});

describe("updatePasswordAction", () => {
  it("requires at least 8 characters", async () => {
    expect((await updatePasswordAction("short")).error).toMatch(/at least 8/);
  });

  it("allows at most 72 characters, the bcrypt limit", async () => {
    expect((await updatePasswordAction("x".repeat(73))).error).toMatch(/at most 72/);
    expect((await updatePasswordAction("x".repeat(72))).success).toBe(true);
  });

  it("accepts a valid password in demo mode", async () => {
    expect(await updatePasswordAction("correct horse battery")).toEqual({ success: true });
  });
});

describe("demo-mode lookups", () => {
  it("has no membership status and a fixed department name", async () => {
    expect(await getMembershipStatusAction()).toBeNull();
    expect(await getMyDepartmentNameAction()).toBe("Computer Science & Engineering");
  });
});
