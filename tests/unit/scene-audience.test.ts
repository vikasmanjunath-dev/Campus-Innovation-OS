import { describe, it, expect } from "vitest";
import { isAudience, CONSTELLATION } from "@/lib/scene/score";
import { audienceMask } from "@/lib/scene/nodes";

describe("isAudience", () => {
  it("accepts exactly the three audiences", () => {
    for (const a of ["student", "teacher", "recruiter"]) expect(isAudience(a)).toBe(true);
  });

  it("rejects everything else, including near misses and non-strings", () => {
    for (const v of ["Student", "admin", "", null, undefined, 1, ["student"]]) expect(isAudience(v)).toBe(false);
  });
});

describe("audienceMask", () => {
  it("has one glow value per node, each within 0 to 1", () => {
    for (const a of ["student", "teacher", "recruiter"] as const) {
      const m = audienceMask(a);
      expect(m).toHaveLength(CONSTELLATION.count);
      for (const v of m) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it("lights the whole class for teachers and the rest dimly", () => {
    const m = audienceMask("teacher");
    expect(m[0]).toBe(1);
    expect(m[CONSTELLATION.classSize]).toBeCloseTo(0.1);
  });

  it("returns a fresh array each call so callers cannot share state", () => {
    expect(audienceMask("student")).not.toBe(audienceMask("student"));
  });
});
