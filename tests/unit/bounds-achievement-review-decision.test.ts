import { describe, it, expect } from "vitest";
import { achievementReviewDecisionSchema } from "@/lib/validation/mentor";

const base = { achievementId: "11111111-1111-4111-8111-111111111111", decision: "verified", feedback: "f".repeat(20) };
const failed = (patch: object) => achievementReviewDecisionSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("achievementReviewDecisionSchema: feedback rejects 4 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ feedback: "a".repeat(4) })).toContain("feedback"));
});

describe("achievementReviewDecisionSchema: feedback accepts 5 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ feedback: "a".repeat(5) })).toEqual([]));
});

describe("achievementReviewDecisionSchema: feedback accepts 1000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ feedback: "a".repeat(1000) })).toEqual([]));
});

describe("achievementReviewDecisionSchema: feedback rejects 1001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ feedback: "a".repeat(1001) })).toContain("feedback"));
});
