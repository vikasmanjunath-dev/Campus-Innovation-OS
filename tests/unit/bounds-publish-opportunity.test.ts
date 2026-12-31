import { describe, it, expect } from "vitest";
import { publishOpportunitySchema } from "@/lib/validation/collaboration";

const base = { projectId: "11111111-1111-4111-8111-111111111111", title: "Firmware help", description: "d".repeat(40), requiredSkills: ["C"], spotsAvailable: 2, expectedContribution: "c".repeat(20) };
const failed = (patch: object) => publishOpportunitySchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("publishOpportunitySchema: title rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ title: "a".repeat(2) })).toContain("title"));
});

describe("publishOpportunitySchema: title accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ title: "a".repeat(3) })).toEqual([]));
});

describe("publishOpportunitySchema: title accepts 120 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ title: "a".repeat(120) })).toEqual([]));
});

describe("publishOpportunitySchema: title rejects 121 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ title: "a".repeat(121) })).toContain("title"));
});

describe("publishOpportunitySchema: description rejects 19 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ description: "a".repeat(19) })).toContain("description"));
});

describe("publishOpportunitySchema: description accepts 20 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ description: "a".repeat(20) })).toEqual([]));
});

describe("publishOpportunitySchema: description accepts 1500 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ description: "a".repeat(1500) })).toEqual([]));
});

describe("publishOpportunitySchema: description rejects 1501 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ description: "a".repeat(1501) })).toContain("description"));
});

describe("publishOpportunitySchema: requiredSkills rejects 0 items", () => {
  it("rejects at the minimum edge", () => expect(failed({ requiredSkills: Array(0).fill("x") })).toContain("requiredSkills"));
});

describe("publishOpportunitySchema: requiredSkills accepts 1 items", () => {
  it("accepts at the minimum edge", () => expect(failed({ requiredSkills: Array(1).fill("x") })).toEqual([]));
});

describe("publishOpportunitySchema: requiredSkills accepts 10 items", () => {
  it("accepts at the maximum edge", () => expect(failed({ requiredSkills: Array(10).fill("x") })).toEqual([]));
});

describe("publishOpportunitySchema: requiredSkills rejects 11 items", () => {
  it("rejects at the maximum edge", () => expect(failed({ requiredSkills: Array(11).fill("x") })).toContain("requiredSkills"));
});

describe("publishOpportunitySchema: spotsAvailable rejects 0", () => {
  it("rejects at the minimum edge", () => expect(failed({ spotsAvailable: 0 })).toContain("spotsAvailable"));
});

describe("publishOpportunitySchema: spotsAvailable accepts 1", () => {
  it("accepts at the minimum edge", () => expect(failed({ spotsAvailable: 1 })).toEqual([]));
});

describe("publishOpportunitySchema: spotsAvailable accepts 10", () => {
  it("accepts at the maximum edge", () => expect(failed({ spotsAvailable: 10 })).toEqual([]));
});

describe("publishOpportunitySchema: spotsAvailable rejects 11", () => {
  it("rejects at the maximum edge", () => expect(failed({ spotsAvailable: 11 })).toContain("spotsAvailable"));
});

describe("publishOpportunitySchema: expectedContribution rejects 9 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ expectedContribution: "a".repeat(9) })).toContain("expectedContribution"));
});

describe("publishOpportunitySchema: expectedContribution accepts 10 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ expectedContribution: "a".repeat(10) })).toEqual([]));
});

describe("publishOpportunitySchema: expectedContribution accepts 600 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ expectedContribution: "a".repeat(600) })).toEqual([]));
});

describe("publishOpportunitySchema: expectedContribution rejects 601 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ expectedContribution: "a".repeat(601) })).toContain("expectedContribution"));
});
