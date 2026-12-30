import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMyUserIdAction, removeMemberAction, withdrawStageRequestAction } from "@/lib/project/team";
import { getStageRequirementsAction, setStageRequirementAction } from "@/lib/department/requirements";
import { decideAchievementAction, getAchievementQueueAction } from "@/lib/mentor/achievements";

type Reply = { data?: unknown; error?: { message: string; code?: string } | null };
let tables: Record<string, Reply> = {};
let rpcReply: Reply = { error: null };
const rpc = vi.fn(async () => rpcReply);
const calls: [string, string, unknown[]][] = [];

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/membership", () => ({ activeMembership: async () => ({ department_id: "d1" }) }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
    rpc,
    storage: { from: () => ({ createSignedUrl: async (path: string) => ({ data: { signedUrl: `https://files.example/${path}` } }) }) },
    from: (table: string) => {
      const reply = () => ({ data: null, error: null, ...tables[table] });
      const query: any = { then: (done: (r: unknown) => void) => done(reply()) };
      for (const method of ["select", "eq", "neq", "in", "order", "maybeSingle", "upsert", "delete"]) {
        query[method] = (...args: unknown[]) => (calls.push([table, method, args]), query);
      }
      return query;
    },
  }),
}));

const ID = "a0000000-0000-4000-8000-000000000001";

beforeEach(() => {
  tables = {};
  rpcReply = { error: null };
  rpc.mockClear();
  calls.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("live team actions", () => {
  it("removes a member and withdraws a request through the database functions", async () => {
    expect(await getMyUserIdAction()).toBe("u1");
    expect(await removeMemberAction({ projectId: ID, userId: ID })).toEqual({ success: true });
    expect(await withdrawStageRequestAction({ projectId: ID, requestId: ID })).toEqual({ success: true });
    expect(rpc.mock.calls).toEqual([
      ["remove_member", { p_project_id: ID, p_user_id: ID }],
      ["withdraw_stage_request", { p_request_id: ID }],
    ]);
  });

  it("refuses bad ids before the database and reports its refusals", async () => {
    expect((await removeMemberAction({ projectId: "x", userId: ID })).success).toBe(false);
    expect((await withdrawStageRequestAction({ projectId: ID, requestId: "x" })).success).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
    rpcReply = { error: { message: "denied", code: "42501" } };
    expect((await removeMemberAction({ projectId: ID, userId: ID })).success).toBe(false);
    expect((await withdrawStageRequestAction({ projectId: ID, requestId: ID })).success).toBe(false);
  });
});

describe("live stage requirements", () => {
  it("reads the overrides of the project's department", async () => {
    tables = { projects: { data: { department_id: "d9" } }, stage_requirements: { data: [{ stage: "pilot", requirement: "Run a two week trial." }] } };
    expect(await getStageRequirementsAction(ID)).toEqual({ pilot: "Run a two week trial." });
    expect(calls).toContainEqual(["stage_requirements", "eq", ["department_id", "d9"]]);
  });

  it("fails loudly rather than showing no requirements when the read fails", async () => {
    tables = { stage_requirements: { error: { message: "offline" } } };
    await expect(getStageRequirementsAction()).rejects.toThrow();
  });

  it("saves, clears and refuses a change the database did not accept", async () => {
    tables = { stage_requirements: { data: [{ stage: "pilot" }] } };
    expect(await setStageRequirementAction({ stage: "pilot", requirement: "Run a two week trial." })).toEqual({ success: true });
    expect(await setStageRequirementAction({ stage: "pilot", requirement: "" })).toEqual({ success: true });
    expect(calls.some(([, method]) => method === "delete")).toBe(true);
    tables = { stage_requirements: { data: [] } };
    expect((await setStageRequirementAction({ stage: "pilot", requirement: "Run a two week trial." })).success).toBe(false);
  });
});

describe("live achievement review", () => {
  it("lists submissions from the reviewer's departments, never their own, with file links", async () => {
    tables = {
      memberships: { data: [{ department_id: "d1" }] },
      achievements: {
        data: [{ id: "a1", title: "Hack", description: "Built it", achievement_type: "hackathon", achieved_on: "2026-01-01", submitted_at: null, student: null, evidence_files: [{ file_name: "c.pdf", storage_path: "u2/c.pdf" }] }],
      },
    };
    const [item] = await getAchievementQueueAction();
    expect(item!.student_name).toBe("Student");
    expect(item!.files).toEqual([{ name: "c.pdf", url: "https://files.example/u2/c.pdf" }]);
    expect(calls).toContainEqual(["achievements", "neq", ["user_id", "u1"]]);
  });

  it("shows nothing to a non-reviewer and throws when a read fails", async () => {
    tables = { memberships: { data: [] } };
    expect(await getAchievementQueueAction()).toEqual([]);
    tables = { memberships: { error: { message: "offline" } } };
    await expect(getAchievementQueueAction()).rejects.toThrow("Could not load achievements.");
    tables = { memberships: { data: [{ department_id: "d1" }] }, achievements: { error: { message: "offline" } } };
    await expect(getAchievementQueueAction()).rejects.toThrow("Could not load achievements.");
  });

  it("records a decision and reports a refused one", async () => {
    const input = { achievementId: ID, decision: "verified" as const, feedback: "Certificate checks out." };
    expect(await decideAchievementAction(input)).toEqual({ success: true });
    rpcReply = { error: { message: "denied", code: "42501" } };
    expect((await decideAchievementAction(input)).success).toBe(false);
  });
});
