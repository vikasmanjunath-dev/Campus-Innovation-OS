// Live-mode behaviour with a stand-in Supabase client: no sample data, errors surfaced, privileged writes via RPC.
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/site", async (original) => ({ ...(await original<typeof import("@/lib/site")>()), isDemoMode: false }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

type Reply = { data?: unknown; error?: { code?: string; message: string } | null };
const db = {
  user: { id: "11111111-1111-4111-8111-111111111111", email: "s@example.edu" } as { id: string; email: string } | null,
  replies: {} as Record<string, Reply>,
  calls: [] as unknown[][],
};
/** A query builder: every method chains; awaiting it yields the reply set for the table. */
const builder = (table: string) => {
  const proxy: any = new Proxy(
    {},
    {
      get: (_, method: string) => {
        if (method === "then") return (resolve: (r: Reply) => void) => resolve({ data: null, error: null, ...db.replies[table] });
        return (...args: unknown[]) => {
          db.calls.push([table, method, ...args]);
          return proxy;
        };
      },
    }
  );
  return proxy;
};
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: db.user } }) },
    from: builder,
    rpc: (name: string, args?: unknown) => {
      db.calls.push(["rpc", name, args]);
      return builder(`rpc:${name}`);
    },
  }),
}));

import * as collab from "@/lib/collaboration/actions";
import { setMemberRoleAction } from "@/lib/admin/actions";
import { createProjectAction } from "@/lib/project/actions";
import { exportMyDataAction, getDemoStateAction } from "@/lib/profile/actions";

const id = "22222222-2222-4222-8222-222222222222";
const invite = { projectId: id, inviteeId: id, contributionRole: "Design", message: "" };

beforeEach(() => {
  db.user = { id: "11111111-1111-4111-8111-111111111111", email: "s@example.edu" };
  db.replies = {};
  db.calls = [];
});

describe("live mode", () => {
  it("shows empty lists, never samples", async () => {
    expect(await collab.getOpportunitiesAction()).toEqual([]);
    expect(await collab.getMyPendingInvitationsAction()).toEqual([]);
    expect(await collab.searchStudentsAction("a")).toEqual([]);
  });

  it("reports a failed read instead of an empty list", async () => {
    db.replies.collaboration_opportunities = { error: { message: "timeout" } };
    await expect(collab.getOpportunitiesAction()).rejects.toThrow("Could not load your data.");
  });

  it("refuses writes without a session", async () => {
    db.user = null;
    expect(await collab.inviteCollaboratorAction(invite)).toMatchObject({ success: false, error: "Please sign in again." });
    expect(db.calls.some((c) => c[1] === "insert")).toBe(false);
  });

  it.each([
    ["23505", "This student already has a pending invitation."],
    ["P0001", "from the database"],
    ["42501", "Could not send the invitation."],
  ])("explains insert error %s", async (code, expected) => {
    db.replies.collaboration_invitations = { error: { code, message: "from the database" } };
    expect((await collab.inviteCollaboratorAction(invite)).error).toBe(expected);
  });

  it("decides through database functions", async () => {
    await collab.respondToApplicationAction({ applicationId: id, decision: "accepted" });
    await setMemberRoleAction({ membershipId: id, role: "mentor" });
    expect(db.calls).toContainEqual(["rpc", "respond_application", { p_application_id: id, p_decision: "accepted" }]);
    expect(db.calls).toContainEqual(["rpc", "set_member_role", { p_membership_id: id, p_role: "mentor" }]);
  });

  it("loads the signed-in profile for editing", async () => {
    db.replies.profiles = { data: { display_name: "Real Person", slug: "real-person", visibility: "private" } };
    expect((await getDemoStateAction()).profile?.displayName).toBe("Real Person");
  });

  it("reads past the 1000-row request limit", async () => {
    db.replies.notifications = { data: Array.from({ length: 1000 }, (_, i) => ({ id: `n-${i}` })) };
    await exportMyDataAction();
    expect(db.calls).toContainEqual(["notifications", "range", 1000, 1999]);
  });

  it("includes what others wrote about the user's work", async () => {
    db.replies.stage_requests = { data: [{ id: "req-1" }] };
    db.replies.reviews = { data: [{ id: "rev-1", feedback: "Add a test plan." }] };
    const result = await exportMyDataAction();
    const data = JSON.parse("json" in result ? result.json : "{}");
    expect(data.reviews_received).toHaveLength(1);
    expect(db.calls).toContainEqual(["reviews", "in", "target_id", ["req-1"]]);
    expect(db.calls).toContainEqual(["project_feedback", "eq", "author_id", db.user!.id]);
  });
  it("does not hand out a partial data export", async () => {
    db.replies.achievements = { error: { message: "timeout" } };
    expect(await exportMyDataAction()).toEqual({ error: "Could not read achievements. Try again." });
  });

  it("files a new project under the user's own department, not the form's", async () => {
    db.replies.memberships = { data: { institution_id: "own-institution", department_id: "own-department" } };
    db.replies.projects = { data: { id } };
    const result = await createProjectAction({
      title: "Rover",
      problemStatement: "A problem statement that is long enough.",
      solutionDescription: "A solution description that is long enough.",
      technologyStack: ["C"],
      visibility: "private",
      status: "submitted",
      departmentId: id,
      institutionId: id,
    });
    expect(result.success).toBe(true);
    const insert = db.calls.find((c) => c[0] === "projects" && c[1] === "insert");
    expect(insert?.[2]).toMatchObject({ department_id: "own-department", institution_id: "own-institution", created_by: db.user!.id });
  });

  it("will not create records without an approved membership", async () => {
    db.replies.memberships = { data: null };
    const result = await createProjectAction({
      title: "Rover",
      problemStatement: "A problem statement that is long enough.",
      solutionDescription: "A solution description that is long enough.",
      technologyStack: ["C"],
      visibility: "private",
      status: "submitted",
      departmentId: id,
      institutionId: id,
    });
    expect(result.success).toBe(false);
    expect(db.calls.some((c) => c[1] === "insert")).toBe(false);
  });

  it("only lets the reset page through as an extra redirect target", async () => {
    const { safeRedirectPath } = await import("@/lib/safe-redirect");
    expect(safeRedirectPath("/reset-password")).toBe("/reset-password");
    expect(safeRedirectPath("/reset-password/../evil")).toBe("/dashboard/student");
    expect(safeRedirectPath("//evil.com/reset-password")).toBe("/dashboard/student");
  });
});

describe("profile links", () => {
  it.each(["javascript:alert(1)", "data:text/html,x", "vbscript:x"])("rejects %s", async (url) => {
    const { profileEditSchema } = await import("@/lib/validation/profile");
    const result = profileEditSchema.safeParse({ displayName: "Ab", slug: "abc", websiteUrl: url });
    expect(result.success).toBe(false);
  });
});
