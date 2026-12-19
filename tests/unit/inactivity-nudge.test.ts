import { describe, it, expect } from "vitest";
import { getInactivityNudge } from "@/lib/inactivity-nudge";

const now = Date.parse("2026-12-19T00:00:00Z");
const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();

describe("getInactivityNudge", () => {
  it("is silent for a recently active project", () => {
    expect(getInactivityNudge({ status: "active", last_activity: ago(3) }, now)).toBeNull();
  });

  it("is silent at exactly the stale limit, as the department's rule is", () => {
    expect(getInactivityNudge({ status: "active", last_activity: ago(30) }, now)).toBeNull();
  });

  it("speaks once past the limit and reports whole days", () => {
    const n = getInactivityNudge({ status: "active", last_activity: ago(45) }, now);
    expect(n?.days).toBe(45);
    expect(n?.message).toContain("45 days");
  });
});
