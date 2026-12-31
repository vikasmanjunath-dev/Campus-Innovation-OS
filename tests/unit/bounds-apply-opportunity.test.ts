import { describe, it, expect } from "vitest";
import { applyOpportunitySchema } from "@/lib/validation/collaboration";

const base = { opportunityId: "11111111-1111-4111-8111-111111111111", statement: "s".repeat(40) };
const failed = (patch: object) => applyOpportunitySchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("applyOpportunitySchema: statement rejects 19 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ statement: "a".repeat(19) })).toContain("statement"));
});

describe("applyOpportunitySchema: statement accepts 20 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ statement: "a".repeat(20) })).toEqual([]));
});

describe("applyOpportunitySchema: statement accepts 1000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ statement: "a".repeat(1000) })).toEqual([]));
});

describe("applyOpportunitySchema: statement rejects 1001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ statement: "a".repeat(1001) })).toContain("statement"));
});
