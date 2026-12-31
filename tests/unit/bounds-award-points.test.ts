import { describe, it, expect } from "vitest";
import { awardPointsSchema } from "@/lib/validation/points";

const base = { projectId: "11111111-1111-4111-8111-111111111111", userId: "11111111-1111-4111-8111-111111111111", points: 10, reason: "Stage approved", sourceType: "project_created" };
const failed = (patch: object) => awardPointsSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("awardPointsSchema: reason rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ reason: "a".repeat(2) })).toContain("reason"));
});

describe("awardPointsSchema: reason accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ reason: "a".repeat(3) })).toEqual([]));
});

describe("awardPointsSchema: reason accepts 200 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ reason: "a".repeat(200) })).toEqual([]));
});

describe("awardPointsSchema: reason rejects 201 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ reason: "a".repeat(201) })).toContain("reason"));
});

describe("awardPointsSchema: points rejects 0", () => {
  it("rejects at the minimum edge", () => expect(failed({ points: 0 })).toContain("points"));
});

describe("awardPointsSchema: points accepts 1", () => {
  it("accepts at the minimum edge", () => expect(failed({ points: 1 })).toEqual([]));
});
