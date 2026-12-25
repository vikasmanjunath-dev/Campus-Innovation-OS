import { describe, it, expect, vi, beforeEach } from "vitest";

let demo = false;
vi.mock("@/lib/site", () => ({ get isDemoMode() { return demo; } }));
const result = { error: null as null | { message: string }, data: [] as unknown[] };
const chain: Record<string, unknown> = {};
for (const m of ["from", "select", "update", "order", "limit", "is"]) chain[m] = () => chain;
chain.then = (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok);
vi.mock("@/lib/supabase/server", () => ({ createClient: () => chain }));

import { getNotificationsAction, getAllNotificationsAction, markNotificationsReadAction } from "@/lib/notifications/actions";

beforeEach(() => {
  demo = false;
  result.error = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("notification actions", () => {
  it("reports success when the update works", async () => {
    expect(await markNotificationsReadAction()).toEqual({ success: true });
  });

  it("reports a refused update without leaking the database text", async () => {
    result.error = { message: "permission denied for table notifications" };
    const r = await markNotificationsReadAction();
    expect(r.success).toBe(false);
    expect(r.error).not.toMatch(/permission denied/);
  });

  it("throws rather than showing an empty list when a read fails", async () => {
    result.error = { message: "down" };
    await expect(getNotificationsAction()).rejects.toThrow("Could not load your data.");
    await expect(getAllNotificationsAction()).rejects.toThrow("Could not load your data.");
  });

  it("marks the sample notices read in demo mode", async () => {
    demo = true;
    await markNotificationsReadAction();
    expect((await getAllNotificationsAction()).every((n) => n.read_at)).toBe(true);
  });
});
