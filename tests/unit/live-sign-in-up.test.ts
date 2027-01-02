import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSignupDepartmentsAction, signInAction, signOutAction, signUpAction } from "@/lib/auth/actions";

const ID = "11111111-1111-4111-8111-111111111111";
let memberships: { role: string; status: string; department_id: string }[];
let taken: { id: string } | null;
let departments: { data: unknown; error: { message: string } | null };
const signIn = vi.fn();
const signUp = vi.fn();
const signOut = vi.fn();

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { signInWithPassword: signIn, signUp, signOut },
    rpc: async () => departments,
    from: () => {
      const query: any = {
        select: () => query,
        eq: () => query,
        order: async () => ({ data: memberships, error: null }),
        maybeSingle: async () => ({ data: taken, error: null }),
      };
      return query;
    },
  }),
}));

const login = { email: "asha@college.edu", password: "correct-horse-battery" };
const form = { ...login, displayName: "Asha Rao", role: "student" as const, institutionId: ID, departmentId: ID, slug: "asha-rao" };
const member = (role: string, status: string) => ({ role, status, department_id: ID });

beforeEach(() => {
  memberships = [];
  taken = null;
  departments = { data: [], error: null };
  signIn.mockReset().mockResolvedValue({ data: { user: { id: "me" } }, error: null });
  signUp.mockReset().mockResolvedValue({ data: { user: { id: "me" }, session: {} }, error: null });
  signOut.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("signing in, live", () => {
  it.each([
    ["student", "/dashboard/student"],
    ["mentor", "/dashboard/mentor"],
    ["department_admin", "/dashboard/department"],
    ["platform_admin", "/dashboard/admin"],
  ])("sends a %s to their workspace", async (role, path) => {
    memberships = [member(role, "active")];
    expect(await signInAction(login)).toEqual({ success: true, redirectTo: path });
  });

  it("prefers an approved membership over a newer request", async () => {
    memberships = [member("mentor", "pending"), member("student", "active")];
    expect((await signInAction(login)).redirectTo).toBe("/dashboard/student");
  });

  it("tells a person still awaiting approval", async () => {
    memberships = [member("mentor", "pending")];
    expect((await signInAction(login)).redirectTo).toBe("/dashboard/student?status=pending_approval");
  });

  it("stays on the form when the password is wrong", async () => {
    signIn.mockResolvedValue({ data: { user: null }, error: { message: "Invalid login credentials" } });
    expect(await signInAction(login)).toEqual({ success: false, error: "Invalid login credentials" });
  });
});

describe("signing up, live", () => {
  it("never lets a person give themselves an administrator role", async () => {
    const result = await signUpAction({ ...form, role: "platform_admin" } as never);
    expect(result.success).toBe(false);
    expect(signUp).not.toHaveBeenCalled();
  });

  it("stops at a handle that is taken", async () => {
    taken = { id: "other" };
    expect((await signUpAction(form)).error).toMatch(/already taken/);
    expect(signUp).not.toHaveBeenCalled();
  });

  it("asks for email confirmation when there is no session yet", async () => {
    signUp.mockResolvedValue({ data: { user: { id: "me" }, session: null }, error: null });
    expect(await signUpAction(form)).toEqual({ success: true, needsVerification: true, redirectTo: "/verify-email" });
  });

  it("marks a mentor as awaiting approval", async () => {
    expect((await signUpAction({ ...form, role: "mentor" })).redirectTo).toBe("/dashboard/mentor?pending=true");
  });

  it("explains a refused email domain", async () => {
    signUp.mockResolvedValue({ data: { user: null, session: null }, error: { message: "Database error saving new user" } });
    expect((await signUpAction(form)).error).toBe("Could not create the account. Use your institution email address, then try again.");
  });
});

describe("the rest of the session, live", () => {
  it("signs out", async () => {
    await signOutAction();
    expect(signOut).toHaveBeenCalledOnce();
  });

  it("does not show an empty department list when loading fails", async () => {
    departments = { data: null, error: { message: "down" } };
    await expect(getSignupDepartmentsAction()).rejects.toThrow("Could not load the department list.");
  });
});
