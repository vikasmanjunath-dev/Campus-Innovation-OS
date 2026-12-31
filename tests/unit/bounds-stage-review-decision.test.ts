import { describe, it, expect } from "vitest";
import { stageReviewDecisionSchema } from "@/lib/validation/mentor";

const base = { requestId: "11111111-1111-4111-8111-111111111111", decision: "approved", feedback: "f".repeat(20) };
const failed = (patch: object) => stageReviewDecisionSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("stageReviewDecisionSchema: feedback rejects 9 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ feedback: "a".repeat(9) })).toContain("feedback"));
});

describe("stageReviewDecisionSchema: feedback accepts 10 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ feedback: "a".repeat(10) })).toEqual([]));
});

describe("stageReviewDecisionSchema: feedback accepts 2000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ feedback: "a".repeat(2000) })).toEqual([]));
});

describe("stageReviewDecisionSchema: feedback rejects 2001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ feedback: "a".repeat(2001) })).toContain("feedback"));
});
