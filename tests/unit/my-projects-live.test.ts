// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { getMyProjectsAction } from "@/lib/project/actions";

const ME = "11111111-1111-4111-8111-111111111111";
const tables: Record<string, unknown[]> = {
  projects: [
    { id: "p1", department_id: "d1", mentor_id: null, title: "One" },
    { id: "p2", department_id: "d1", mentor_id: null, title: "Two" },
  ],
  project_members: [{ project_id: "p1" }, { project_id: "p1" }, { project_id: "p1" }, { project_id: "p2" }],
  stage_requests: [{ project_id: "p1", status: "submitted" }, { project_id: "p2", status: "verified" }],
  project_stage_history: [{ project_id: "p2" }, { project_id: "p2" }],
  project_points: [{ project_id: "p1", points: 10 }, { project_id: "p1", points: 25 }],
};
const query = (table: string): any => {
  const result = { data: tables[table] ?? [], error: null };
  const chain: any = new Proxy(function () {}, {
    get: (_t, key) =>
      key === "then"
        ? (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok)
        : key === "range"
          ? (from: number) => Promise.resolve(from === 0 ? result : { data: [], error: null })
          : () => chain,
  });
  return chain;
};
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    from: query,
    rpc: async () => ({ data: [], error: null }),
    auth: { getUser: async () => ({ data: { user: { id: ME } } }) },
  }),
}));
vi.mock("@/lib/site", async (orig) => ({ ...(await orig<object>()), isDemoMode: false }));

describe("the live project list", () => {
  it("carries each project's real team, reviews, approvals and points", async () => {
    const [one, two] = await getMyProjectsAction();
    expect(one).toMatchObject({ team_size: 3, pending_review: true, approvals: 0, points: 35 });
    expect(two).toMatchObject({ team_size: 1, pending_review: false, approvals: 2, points: 0 });
  });
});
