import { beforeEach, describe, expect, it, vi } from "vitest";
import { assignMentorAction, createProjectAction, requestStageTransitionAction } from "@/lib/project/actions";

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

const project = {
  title: "Soil moisture network", problemStatement: "Farms cannot see when a field is dry.",
  solutionDescription: "Low cost sensors report over long range radio.", technologyStack: ["LoRa"],
  visibility: "private" as const, status: "submitted" as const, departmentId: ID, institutionId: ID,
};
const request = {
  projectId: ID, fromStage: "idea" as const, toStage: "prototype" as const, progressDescription: "Built and tested the first sensor node.",
  evidenceFileName: "photo.png", evidenceMimeType: "image/png" as const, evidenceFileSize: 10, evidenceStoragePath: "me/photo.png",
};

beforeEach(() => {
  user = { id: "me" };
  replies = {};
  calls = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("creating a project, live", () => {
  beforeEach(() => {
    replies.memberships = [ok({ institution_id: "i", department_id: "d" })];
    replies.projects = [ok({ id: "new" })];
  });

  it("starts at the idea stage with the creator as lead", async () => {
    expect(await createProjectAction(project)).toEqual({ success: true, projectId: "new" });
    expect(calls).toContainEqual(["projects", "insert", expect.objectContaining({ created_by: "me", current_stage: "idea", mentor_id: null })]);
    expect(calls).toContainEqual(["project_members", "insert", expect.objectContaining({ project_id: "new", user_id: "me", membership_role: "lead" })]);
  });

  it("keeps the created project when recording the lead fails, so a retry does not duplicate it", async () => {
    replies.project_members = [refused("XX000")];
    expect(await createProjectAction(project)).toEqual({ success: true, projectId: "new" });
  });

  it("explains a refused project without database text", async () => {
    replies.projects = [refused("23505")];
    expect(await createProjectAction(project)).toEqual({ success: false, error: "That already exists." });
  });
});

describe("asking for the next stage, live", () => {
  it("never reaches the database when a stage is skipped", async () => {
    expect((await requestStageTransitionAction({ ...request, toStage: "pilot" })).error).toMatch(/sequentially/);
    expect(calls).toEqual([]);
  });

  it("hands the checks to the database function", async () => {
    replies.submit_stage_request = [ok("req")];
    expect(await requestStageTransitionAction(request)).toEqual({ success: true, requestId: "req" });
    expect(calls[0]).toEqual(["rpc", "submit_stage_request", expect.objectContaining({ p_project_id: ID, p_from: "idea", p_to: "prototype", p_storage_path: "me/photo.png", p_notes: "" })]);
  });

  it("passes on the database's reason for refusing", async () => {
    replies.submit_stage_request = [refused("P0001", "A request is already waiting for review")];
    expect((await requestStageTransitionAction(request)).error).toBe("A request is already waiting for review");
  });

  it("asks for a sign-in first", async () => {
    user = null;
    expect((await requestStageTransitionAction(request)).success).toBe(false);
    expect(calls).toEqual([]);
  });
});

describe("choosing the first mentor, live", () => {
  it("writes only while the project has none", async () => {
    replies.projects = [ok([{ id: ID }])];
    expect(await assignMentorAction({ projectId: ID, mentorId: OTHER })).toEqual({ success: true });
    expect(calls).toContainEqual(["projects", "is", "mentor_id", null]);
  });

  it("says when one is already assigned", async () => {
    replies.projects = [ok([])];
    expect((await assignMentorAction({ projectId: ID, mentorId: OTHER })).error).toBe("This project already has a mentor.");
  });
});
