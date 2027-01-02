import { beforeEach, describe, expect, it, vi } from "vitest";
import { resubmitAchievementAction, withdrawAchievementAction } from "@/lib/profile/lifecycle";
import { exploreProjectsAction, publicProjectsAction } from "@/lib/project/explore";
import { getAssignableMentorsAction, reassignMentorAction } from "@/lib/department/actions";
import { addProjectFeedbackAction, deleteDraftAction, setProjectArchivedAction, submitDraftAction, updateProjectDetailsAction } from "@/lib/project/lifecycle";
import { getMembershipStatusAction, getMyDepartmentNameAction } from "@/lib/auth/password";

type Reply = { data: unknown; error: { code?: string; message: string } | null };
const ID = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

let user: { id: string } | null;
let tables: Record<string, Reply>;
let rpcs: Record<string, Reply>;
let calls: unknown[][];

const ok = (data: unknown): Reply => ({ data, error: null });
const refused = (code: string, message = "raw database text"): Reply => ({ data: null, error: { code, message } });

// Every builder method records itself and returns the builder; awaiting it gives the table's reply.
function builder(name: string, reply: () => Reply) {
  const query: any = new Proxy(
    {},
    {
      get: (_, method: string) =>
        method === "then"
          ? (done: (r: Reply) => unknown) => done(reply())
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
    from: (table: string) => builder(table, () => tables[table] ?? ok(null)),
    rpc: (fn: string, args?: unknown) => (calls.push(["rpc", fn, args]), builder(fn, () => rpcs[fn] ?? ok(null))),
  }),
}));

beforeEach(() => {
  user = { id: "me" };
  tables = {};
  rpcs = {};
  calls = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("withdrawing and resubmitting an achievement, live", () => {
  it("asks the database to withdraw it", async () => {
    expect(await withdrawAchievementAction(ID)).toEqual({ success: true });
    expect(calls[0]).toEqual(["rpc", "withdraw_achievement", { p_achievement_id: ID }]);
  });

  it("does not pass database text on when it refuses", async () => {
    rpcs.withdraw_achievement = refused("XX000");
    expect(await withdrawAchievementAction(ID)).toEqual({ success: false, error: "Could not save. Try again." });
  });

  it("resubmits only a draft or a returned one", async () => {
    tables.achievements = ok([{ id: ID }]);
    expect(await resubmitAchievementAction({ id: ID, description: "  A fuller description  " })).toEqual({ success: true });
    expect(calls).toContainEqual(["achievements", "update", { description: "A fuller description", verification_status: "submitted" }]);
    expect(calls).toContainEqual(["achievements", "in", "verification_status", ["draft", "changes_requested"]]);
  });

  it("reports failure when no row changed", async () => {
    tables.achievements = ok([]);
    expect((await resubmitAchievementAction({ id: ID, description: "A fuller description" })).success).toBe(false);
  });
});

describe("browsing shared projects, live", () => {
  it("shows nothing without an active membership", async () => {
    expect(await exploreProjectsAction()).toEqual([]);
    expect(calls.some(([table]) => table === "projects")).toBe(false);
  });

  it("limits the list to shared, open projects of my department", async () => {
    tables.memberships = ok({ institution_id: "i", department_id: "d1" });
    tables.projects = ok([{ id: ID }]);
    expect(await exploreProjectsAction()).toEqual([{ id: ID }]);
    expect(calls).toContainEqual(["projects", "eq", "department_id", "d1"]);
    expect(calls).toContainEqual(["projects", "in", "visibility", ["institution_only", "public"]]);
    expect(calls).toContainEqual(["projects", "in", "status", ["submitted", "active"]]);
  });

  it("says loading failed instead of showing an empty list", async () => {
    tables.memberships = ok({ institution_id: "i", department_id: "d1" });
    tables.projects = refused("XX000");
    await expect(exploreProjectsAction()).rejects.toThrow("Could not load your data.");
  });

  it("lists nothing for a profile that is not public", async () => {
    expect(await publicProjectsAction("private-person")).toEqual([]);
    expect(calls).toContainEqual(["profiles", "eq", "visibility", "public"]);
    expect(calls.some(([table]) => table === "projects")).toBe(false);
  });

  it("lists only public, active projects on a public profile", async () => {
    tables.profiles = ok({ id: "owner" });
    tables.projects = ok([{ id: ID }]);
    expect(await publicProjectsAction("someone")).toEqual([{ id: ID }]);
    expect(calls).toContainEqual(["projects", "eq", "created_by", "owner"]);
    expect(calls).toContainEqual(["projects", "eq", "visibility", "public"]);
    expect(calls).toContainEqual(["projects", "eq", "status", "active"]);
  });
});

describe("mentor assignment, live", () => {
  it("offers only active mentors, by name", async () => {
    rpcs.list_memberships = ok([
      { user_id: "b", display_name: "Bela", role: "mentor", status: "active" },
      { user_id: "s", display_name: "Sam", role: "student", status: "active" },
      { user_id: "p", display_name: "Pat", role: "mentor", status: "pending" },
      { user_id: "a", display_name: "Asha", role: "mentor", status: "active" },
    ]);
    expect(await getAssignableMentorsAction()).toEqual([
      { id: "a", display_name: "Asha" },
      { id: "b", display_name: "Bela" },
    ]);
  });

  it("passes the database's own wording to the administrator", async () => {
    rpcs.reassign_mentor = refused("P0001", "That person is not a mentor in this department");
    expect(await reassignMentorAction({ projectId: ID, mentorId: OTHER })).toEqual({
      success: false,
      error: "That person is not a mentor in this department",
    });
  });
});

describe("membership shown in page headers, live", () => {
  it.each([
    [["rejected", "pending", "active"], "active"],
    [["rejected", "pending"], "pending"],
    [["rejected"], "rejected"],
    [[], null],
  ])("reduces %j to %s", async (statuses, expected) => {
    tables.memberships = ok((statuses as string[]).map((status) => ({ status })));
    expect(await getMembershipStatusAction()).toBe(expected);
  });

  it("is silent for a signed-out caller", async () => {
    user = null;
    expect(await getMembershipStatusAction()).toBeNull();
    expect(await getMyDepartmentNameAction()).toBe("");
  });

  it("names my department", async () => {
    tables.memberships = ok({ department: { name: "Civil" } });
    expect(await getMyDepartmentNameAction()).toBe("Civil");
  });
});

describe("changing a project, live", () => {
  const details = { projectId: ID, title: "Soil moisture network", problemStatement: "Farms cannot see when a field is dry.", solutionDescription: "Low cost sensors report over long range radio." };

  it("says so when row security lets no row change", async () => {
    tables.projects = ok([]);
    expect(await setProjectArchivedAction({ projectId: ID, archived: true })).toEqual({ success: false, error: "You cannot change this project." });
    expect((await updateProjectDetailsAction(details)).error).toBe("Only the project team can edit these details.");
    expect((await submitDraftAction(ID)).error).toBe("Only the project team can submit this draft.");
  });

  it("restores an archived project to active", async () => {
    tables.projects = ok([{ id: ID }]);
    expect(await setProjectArchivedAction({ projectId: ID, archived: false })).toEqual({ success: true });
    expect(calls).toContainEqual(["projects", "update", { status: "active" }]);
  });

  it("writes only the descriptive fields", async () => {
    tables.projects = ok([{ id: ID }]);
    await updateProjectDetailsAction(details);
    expect(calls).toContainEqual(["projects", "update", { title: details.title, problem_statement: details.problemStatement, solution_description: details.solutionDescription }]);
  });

  it("submits only a draft", async () => {
    tables.projects = ok([{ id: ID }]);
    expect(await submitDraftAction(ID)).toEqual({ success: true });
    expect(calls).toContainEqual(["projects", "eq", "status", "draft"]);
  });

  it("passes on why a draft cannot be deleted", async () => {
    rpcs.delete_draft_project = refused("P0001", "Only an unused draft can be deleted");
    expect(await deleteDraftAction(ID)).toEqual({ success: false, error: "Only an unused draft can be deleted" });
  });

  it("signs feedback with the caller, never a name from the browser", async () => {
    expect(await addProjectFeedbackAction({ projectId: ID, body: "Measure the battery drain next." })).toEqual({ success: true });
    expect(calls).toContainEqual(["project_feedback", "insert", { project_id: ID, author_id: "me", body: "Measure the battery drain next." }]);
  });

  it("refuses feedback from a signed-out caller or an outsider", async () => {
    user = null;
    expect((await addProjectFeedbackAction({ projectId: ID, body: "Measure the battery drain next." })).error).toBe("Please sign in again.");
    user = { id: "me" };
    tables.project_feedback = refused("42501");
    expect((await addProjectFeedbackAction({ projectId: ID, body: "Measure the battery drain next." })).success).toBe(false);
  });
});
