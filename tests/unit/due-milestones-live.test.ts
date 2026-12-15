import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDueMilestonesAction } from "@/lib/project/milestones";

const calls: [string, string, unknown[]][] = [];
let memberships: { project_id: string }[] = [];

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
    from: (table: string) => {
      const result =
        table === "project_members"
          ? { data: memberships, error: null }
          : { data: [{ id: "m1", title: "Fly", due_on: "2026-01-15", project_id: "p1", project: { title: "Rover" } }], count: 7, error: null };
      const query: any = { then: (done: (r: unknown) => void) => done(result) };
      for (const method of ["select", "eq", "neq", "in", "is", "not", "order", "limit"]) {
        query[method] = (...args: unknown[]) => (calls.push([table, method, args]), query);
      }
      return query;
    },
  }),
}));

describe("live due milestones", () => {
  beforeEach(() => {
    calls.length = 0;
    memberships = [{ project_id: "p1" }];
  });

  it("is limited to the caller's own live projects and counts what it leaves out", async () => {
    await expect(getDueMilestonesAction()).resolves.toMatchObject({ items: [{ project_title: "Rover" }], more: 6 });
    // Row security lets mentors and admins read other teams' rows, so the query itself must narrow.
    expect(calls).toContainEqual(["project_members", "eq", ["user_id", "u1"]]);
    expect(calls).toContainEqual(["project_milestones", "in", ["project_id", ["p1"]]]);
    expect(calls).toContainEqual(["project_milestones", "neq", ["project.status", "archived"]]);
  });

  it("asks for no milestones when the caller is on no team", async () => {
    memberships = [];
    await expect(getDueMilestonesAction()).resolves.toEqual({ items: [], more: 0 });
    expect(calls.some(([table]) => table === "project_milestones")).toBe(false);
  });
});
