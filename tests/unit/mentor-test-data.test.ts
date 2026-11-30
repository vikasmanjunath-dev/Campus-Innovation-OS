import { afterEach, describe, expect, it, vi } from "vitest";

/** A fresh copy of the demo store, as a newly started server would build it. */
async function load(flag?: string) {
  vi.stubEnv("DEMO_MENTOR_TEST", flag ?? "");
  delete (globalThis as { __ciosDemo?: unknown }).__ciosDemo;
  vi.resetModules();
  return (await import("@/lib/demo/store")).demo;
}

describe("mentor test data", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete (globalThis as { __ciosDemo?: unknown }).__ciosDemo;
  });

  it("adds three cases only when asked, each on a project at the stage it leaves", async () => {
    expect((await load()).requests).toHaveLength(2);
    const demo = await load("true");
    expect(demo.requests).toHaveLength(5);
    for (const r of demo.requests) {
      expect(demo.projects.find((p) => p.id === r.project_id)?.current_stage).toBe(r.from_stage);
      // Waiting times stay believable whenever the test is run.
      expect(Date.now() - new Date(r.created_at).getTime()).toBeLessThan(10 * 86_400_000);
    }
  });
});
