import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createDepartmentAction, decideMembershipAction, deleteDepartmentAction, exportAuditCsvAction, listAuditAction,
  listMembershipsAction, renameDepartmentAction, setMemberRoleAction,
} from "@/lib/admin/actions";
import { addMilestoneAction, getDueMilestonesAction, setMilestoneDoneAction } from "@/lib/project/milestones";

type Reply = { data: unknown; error: { code?: string; message: string } | null };
const ID = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

let user: { id: string } | null;
let replies: Record<string, Reply[]>;
let calls: unknown[][];

const ok = (data: unknown): Reply => ({ data, error: null });
const refused = (code: string, message = "raw database text"): Reply => ({ data: null, error: { code, message } });

// Each builder method records itself; awaiting takes the table's next reply, repeating the last one.
function builder(name: string) {
  const next = () => {
    const queue = replies[name] ?? [ok(null)];
    return queue.length > 1 ? queue.shift()! : queue[0]!;
  };
  const query: any = new Proxy(
    {},
    {
      get: (_, method: string) =>
        method === "then"
          ? (done: (r: Reply) => unknown, fail: (e: unknown) => unknown) => Promise.resolve(next()).then(done, fail)
          : (...args: unknown[]) => (calls.push([name, method, ...args]), query),
    }
  );
  return query;
}

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user } }) },
    from: builder,
    rpc: (fn: string, args?: unknown) => (calls.push(["rpc", fn, args]), builder(fn)),
  }),
}));

beforeEach(() => {
  user = { id: "me" };
  replies = {};
  calls = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const did = (method: string) => calls.some(([, m]) => m === method);

describe("administration, live", () => {
  it("lists pending requests first, then by name", async () => {
    const row = (display_name: string, status: string) => ({ display_name, status });
    replies.list_memberships = [ok([row("Zed", "active"), row("Bela", "pending"), row("Asha", "active")])];
    expect((await listMembershipsAction()).map((m) => m.display_name)).toEqual(["Bela", "Asha", "Zed"]);
  });

  it("decides and changes roles through database functions", async () => {
    await decideMembershipAction({ membershipId: ID, decision: "active" });
    await setMemberRoleAction({ membershipId: ID, role: "mentor" });
    expect(calls).toContainEqual(["rpc", "decide_membership", { p_membership_id: ID, p_decision: "active" }]);
    expect(calls).toContainEqual(["rpc", "set_member_role", { p_membership_id: ID, p_role: "mentor" }]);
    replies.set_member_role = [refused("42501")];
    expect((await setMemberRoleAction({ membershipId: ID, role: "platform_admin" })).error).toBe("You do not have permission to do that.");
  });

  it("names the actor of each audit event, or the system", async () => {
    replies.audit_events = [ok([{ id: ID, action: "A", target_type: "project", target_id: OTHER, created_at: "t", actor: null }])];
    expect(await listAuditAction(1)).toEqual([{ id: ID, action: "A", actor: "System", target: "project 22222222", created_at: "t" }]);
  });

  it("does not let a formula in a name run in the exported spreadsheet", async () => {
    replies.audit_events = [ok([{ id: ID, action: "A", target_type: "p", target_id: null, created_at: "t", actor: { display_name: "=HYPERLINK(1)" } }])];
    expect((await exportAuditCsvAction()).csv).not.toMatch(/,"?=HYPERLINK/);
  });

  it("adds a department only for a platform administrator, in their institution", async () => {
    expect((await createDepartmentAction({ name: "Civil", code: "civ" })).error).toBe("Only a platform administrator can add departments.");
    expect(did("insert")).toBe(false);
    replies.memberships = [ok({ institution_id: "i" })];
    expect(await createDepartmentAction({ name: "Civil", code: "civ" })).toEqual({ success: true });
    expect(calls).toContainEqual(["departments", "insert", { institution_id: "i", name: "Civil", code: "CIV" }]);
  });

  it("does not report a rename or delete that changed nothing", async () => {
    replies.departments = [ok([])];
    expect((await renameDepartmentAction({ id: ID, name: "Civil", code: "CIV" })).error).toBe("Only a platform administrator can edit departments.");
    expect((await deleteDepartmentAction(ID)).error).toBe("Only a platform administrator can delete departments.");
  });

  it("explains a code that is taken", async () => {
    replies.departments = [refused("23505")];
    expect((await renameDepartmentAction({ id: ID, name: "Civil", code: "CIV" })).error).toBe("That code is already used.");
  });
});

describe("milestones, live", () => {
  it("stores no due date as empty", async () => {
    expect(await addMilestoneAction({ projectId: ID, title: "Field test", dueOn: "" })).toEqual({ success: true });
    expect(calls).toContainEqual(["project_milestones", "insert", { project_id: ID, title: "Field test", due_on: null }]);
  });

  it("refuses an outsider's changes", async () => {
    replies.project_milestones = [refused("42501")];
    expect((await addMilestoneAction({ projectId: ID, title: "Field test" })).error).toBe("Only the project team can add milestones.");
    replies.project_milestones = [ok([])];
    expect((await setMilestoneDoneAction({ projectId: ID, milestoneId: OTHER, done: true })).error).toBe("Only the project team can update milestones.");
  });

  it("shows due work only from the caller's own projects, and counts the rest", async () => {
    replies.project_members = [ok([{ project_id: ID }])];
    replies.project_milestones = [{ ...ok([{ id: OTHER, title: "Field test", due_on: "2026-01-01", project_id: ID, project: { title: "Soil" } }]), count: 4 } as Reply];
    expect(await getDueMilestonesAction()).toEqual({ items: [{ id: OTHER, title: "Field test", due_on: "2026-01-01", project_id: ID, project_title: "Soil" }], more: 3 });
    expect(calls).toContainEqual(["project_milestones", "in", "project_id", [ID]]);
  });

  it("asks for nothing when the caller is on no team", async () => {
    replies.project_members = [ok([])];
    expect(await getDueMilestonesAction()).toEqual({ items: [], more: 0 });
    expect(calls.some(([table]) => table === "project_milestones")).toBe(false);
  });
});
