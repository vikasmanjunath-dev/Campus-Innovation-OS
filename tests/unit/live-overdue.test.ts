import { beforeEach, describe, expect, it, vi } from "vitest";
import { listOverdueReviewsAction } from "@/lib/department/overdue";

type Reply = { data: unknown; error: { code?: string; message: string } | null };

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

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

beforeEach(() => {
  user = { id: "me" };
  replies = {};
  calls = [];
});

describe("overdue reviews, live", () => {
  it("shows nothing to someone who administers no department", async () => {
    replies.memberships = [ok([])];
    expect(await listOverdueReviewsAction()).toEqual([]);
    expect(calls.some(([table]) => table === "stage_requests")).toBe(false);
  });

  it("merges late requests and achievements of my departments, longest wait first", async () => {
    replies.memberships = [ok([{ department_id: "d" }])];
    replies.stage_requests = [ok([{ id: "r", created_at: daysAgo(9), project: { title: "Soil", mentor: null } }])];
    replies.achievements = [ok([{ id: "a", title: "Finalist", submitted_at: daysAgo(20) }])];
    expect(await listOverdueReviewsAction()).toEqual([
      { id: "a", title: "Achievement: Finalist", mentor: "Any department mentor", days: 20 },
      { id: "r", title: "Soil", mentor: "Not assigned", days: 9 },
    ]);
    expect(calls).toContainEqual(["stage_requests", "in", "project.department_id", ["d"]]);
    expect(calls).toContainEqual(["achievements", "in", "department_id", ["d"]]);
  });

  it("does not show an empty list when a read fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    replies.memberships = [refused("XX000")];
    await expect(listOverdueReviewsAction()).rejects.toThrow("Could not load your data.");
  });
});
