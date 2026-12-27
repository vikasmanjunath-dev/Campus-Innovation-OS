import { describe, it, expect, vi, beforeEach } from "vitest";

let user: { id: string } | null = { id: "u1" };
let results: Record<string, { data: unknown; error: null | { message: string } }> = {};
vi.mock("@/lib/site", () => ({ isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user } }) },
    from: (table: string) => {
      const chain: Record<string, unknown> = {};
      for (const m of ["select", "eq", "in", "neq", "is", "not", "order", "limit"]) chain[m] = () => chain;
      chain.then = (ok: (v: unknown) => unknown) => Promise.resolve(results[table]).then(ok);
      return chain;
    },
  }),
}));

import { getDeadlinesAction } from "@/lib/deadlines/actions";

beforeEach(() => {
  user = { id: "u1" };
  results = {
    project_members: { data: [{ project_id: "p1" }], error: null },
    project_milestones: { data: [{ id: "m1", title: "Pilot", due_on: "2027-01-05", project_id: "p1", project: null }], error: null },
  };
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("getDeadlinesAction", () => {
  it("maps rows and names a missing project", async () => {
    expect(await getDeadlinesAction()).toEqual([
      { id: "m1", title: "Pilot", due_on: "2027-01-05", project_id: "p1", project_title: "Project" },
    ]);
  });
  it("is empty when signed out or on no project", async () => {
    results.project_members!.data = [];
    expect(await getDeadlinesAction()).toEqual([]);
    user = null;
    expect(await getDeadlinesAction()).toEqual([]);
  });
  it("throws when a read fails", async () => {
    results.project_milestones = { data: null, error: { message: "down" } };
    await expect(getDeadlinesAction()).rejects.toThrow();
  });
});
