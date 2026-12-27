import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ rpc }) }));

let GET: () => Promise<Response>;
beforeEach(async () => {
  vi.useRealTimers();
  vi.resetModules();
  rpc.mockReset();
  ({ GET } = await import("@/app/api/health/route"));
});
/** Let the reused answer expire. */
const later = () => vi.setSystemTime(Date.now() + 6000);

describe("health check", () => {
  it("reports database reachability without details", async () => {
    rpc.mockResolvedValueOnce({ error: null });
    expect((await GET()).status).toBe(200);
    later();
    rpc.mockResolvedValueOnce({ error: { message: "secret host unreachable" } });
    const down = await GET();
    expect(down.status).toBe(503);
    expect(await down.json()).toEqual({ ok: false });
    later();
    rpc.mockRejectedValueOnce(new Error("offline"));
    expect((await GET()).status).toBe(503);
  });

  it("asks the database once however often it is called", async () => {
    rpc.mockResolvedValue({ error: null });
    await GET();
    await GET();
    await GET();
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("shares one read between calls that arrive together", async () => {
    rpc.mockResolvedValue({ error: null });
    await Promise.all([GET(), GET(), GET()]);
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("answers 503 when the database never replies", async () => {
    vi.useFakeTimers();
    rpc.mockReturnValueOnce(new Promise(() => {}));
    const pending = GET();
    await vi.advanceTimersByTimeAsync(5000);
    expect((await pending).status).toBe(503);
    vi.useRealTimers();
  });
});
