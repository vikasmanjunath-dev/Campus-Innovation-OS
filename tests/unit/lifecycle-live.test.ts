import { beforeEach, describe, expect, it, vi } from "vitest";
import { addProjectFeedbackAction, setProjectArchivedAction, submitDraftAction, updateProjectDetailsAction } from "@/lib/project/lifecycle";

// Row security answers a forbidden update with zero rows and no error; that must never read as success.
const state = vi.hoisted(() => ({ rows: [] as unknown[], user: null as null | { id: string }, insertError: null as null | { message: string } }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => {
  const query: any = {
    update: () => query,
    eq: () => query,
    select: async () => ({ data: state.rows, error: null }),
    insert: async () => ({ error: state.insertError }),
  };
  return { createClient: () => ({ from: () => query, auth: { getUser: async () => ({ data: { user: state.user } }) } }) };
});

const id = "11111111-1111-1111-1111-111111111111";

describe("project changes the database refuses", () => {
  beforeEach(() => Object.assign(state, { rows: [], user: null, insertError: null }));

  it("reports failure when no row changed", async () => {
    expect((await setProjectArchivedAction({ projectId: id, archived: true })).success).toBe(false);
    expect((await submitDraftAction(id)).success).toBe(false);
    const edit = { projectId: id, title: "A project", problemStatement: "A real problem to solve here.", solutionDescription: "A described solution for it." };
    expect((await updateProjectDetailsAction(edit)).success).toBe(false);
    state.rows = [{ id }];
    expect((await updateProjectDetailsAction(edit)).success).toBe(true);
  });

  it("refuses feedback without a session or when row security rejects it", async () => {
    const feedback = { projectId: id, body: "Long enough feedback text." };
    expect((await addProjectFeedbackAction(feedback)).success).toBe(false);
    state.user = { id };
    state.insertError = { message: "new row violates row-level security policy" };
    expect((await addProjectFeedbackAction(feedback)).error).toContain("Only the assigned mentor");
  });
});
