import { describe, expect, it, vi } from "vitest";
import { getMentorHistoryAction, getMentorQueueAction } from "@/lib/mentor/actions";

const rows: Record<string, unknown[]> = {
  reviews: [
    { id: "r1", target_id: "s1", target_type: "stage_request", decision: "approved", feedback: "Good.", created_at: "2026-12-01T00:00:00Z" },
    { id: "r2", target_id: "a1", target_type: "achievement", decision: "rejected", feedback: "No proof.", created_at: "2026-12-02T00:00:00Z" },
    { id: "r3", target_id: "gone", target_type: "stage_request", decision: "approved", feedback: "Old.", created_at: "2026-12-03T00:00:00Z" },
  ],
  stage_requests: [{ id: "s1", from_stage: "idea", to_stage: "prototype", project: { title: "Rover", profiles: { display_name: "Asha" } } }],
  queue: [{ id: "s1", requested_by: "u1", project: { title: "Rover", mentor_id: "m1", project_members: [{ count: 4 }] }, evidence_files: [] }],
  achievements: [{ id: "a1", title: "Hackathon", profiles: { display_name: "Ravi" } }],
};

vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: { id: "m1" } } }) },
    from: (table: string) => {
      const query: any = {
        select: () => query,
        eq: () => query,
        in: () => query,
        order: () => query,
        // The queue awaits the builder itself rather than a page of it.
        then: (done: (r: unknown) => void) => done({ data: rows.queue, error: null }),
        range: async (from: number) => ({ data: from === 0 ? rows[table] : [], error: null }),
      };
      return query;
    },
  }),
}));

describe("live review history", () => {
  it("says what each decision was about", async () => {
    const history = await getMentorHistoryAction();
    expect(history[0]).toMatchObject({ project_title: "Rover", student_name: "Asha", from_stage: "idea", to_stage: "prototype" });
    expect(history[1]).toMatchObject({ project_title: "Hackathon", student_name: "Ravi" });
    // A target the mentor may no longer read keeps the decision, without details.
    expect(history[2]).toMatchObject({ feedback: "Old." });
    expect(history[2]!.project_title).toBeUndefined();
  });
});

describe("live review queue", () => {
  it("shows the real team size and who may decide", async () => {
    const [item] = await getMentorQueueAction();
    expect(item).toMatchObject({ team_size: 4, can_decide: true, project_title: "Rover" });
  });
});
