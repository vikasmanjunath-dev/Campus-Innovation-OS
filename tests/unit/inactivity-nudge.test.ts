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

describe("getInactivityNudge edge cases", () => {
  it("never nudges an archived project, however old", () => {
    expect(getInactivityNudge({ status: "archived", last_activity: ago(400) }, now)).toBeNull();
    expect(getInactivityNudge({ status: "Archived", last_activity: ago(400) }, now)).toBeNull();
  });

  it("stays silent when the date is missing or unreadable", () => {
    expect(getInactivityNudge({ status: "active" }, now)).toBeNull();
    expect(getInactivityNudge({ status: "active", last_activity: null }, now)).toBeNull();
    expect(getInactivityNudge({ status: "active", last_activity: "not a date" }, now)).toBeNull();
  });

  it("does not nudge for a future date caused by clock skew", () => {
    expect(getInactivityNudge({ status: "active", last_activity: ago(-5) }, now)).toBeNull();
  });

  it("agrees with the department's isStalled for every age and status", async () => {
    const { isStalled } = await import("@/lib/department/metrics");
    for (const status of ["draft", "submitted", "active", "archived"]) {
      for (const age of [0, 1, 29, 30, 31, 90]) {
        const p = { status, last_activity: ago(age) };
        expect(getInactivityNudge(p, now) !== null).toBe(isStalled(p, now));
      }
    }
  });
});
