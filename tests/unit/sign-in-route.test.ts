import { describe, expect, it, vi } from "vitest";

const rows = [
  { role: "student", department_id: "d2", status: "pending" },
  { role: "mentor", department_id: "d1", status: "active" },
];

vi.mock("@/lib/site", async (load) => ({ ...(await load<typeof import("@/lib/site")>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { signInWithPassword: async () => ({ data: { user: { id: "u1" } }, error: null }) },
    from: () => ({ select: () => ({ eq: () => ({ order: async () => ({ data: rows, error: null }) }) }) }),
  }),
}));

import { signInAction } from "@/lib/auth/actions";

describe("where sign-in sends a member", () => {
  it("prefers an approved membership over a newer pending request", async () => {
    const result = await signInAction({ email: "a@college.edu", password: "a-long-password" });
    expect(result.redirectTo).toBe("/dashboard/mentor");
  });
});
