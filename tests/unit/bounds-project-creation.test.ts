import { describe, it, expect } from "vitest";
import { projectCreationSchema } from "@/lib/validation/project";

const base = { title: "AeroMesh", problemStatement: "p".repeat(40), solutionDescription: "s".repeat(40), technologyStack: ["LoRa"], departmentId: "11111111-1111-4111-8111-111111111111", institutionId: "11111111-1111-4111-8111-111111111111" };
const failed = (patch: object) => projectCreationSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("projectCreationSchema: title rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ title: "a".repeat(2) })).toContain("title"));
});

describe("projectCreationSchema: title accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ title: "a".repeat(3) })).toEqual([]));
});

describe("projectCreationSchema: title accepts 120 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ title: "a".repeat(120) })).toEqual([]));
});

describe("projectCreationSchema: title rejects 121 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ title: "a".repeat(121) })).toContain("title"));
});

describe("projectCreationSchema: problemStatement rejects 19 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ problemStatement: "a".repeat(19) })).toContain("problemStatement"));
});

describe("projectCreationSchema: problemStatement accepts 20 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ problemStatement: "a".repeat(20) })).toEqual([]));
});

describe("projectCreationSchema: problemStatement accepts 2000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ problemStatement: "a".repeat(2000) })).toEqual([]));
});

describe("projectCreationSchema: problemStatement rejects 2001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ problemStatement: "a".repeat(2001) })).toContain("problemStatement"));
});

describe("projectCreationSchema: solutionDescription rejects 19 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ solutionDescription: "a".repeat(19) })).toContain("solutionDescription"));
});

describe("projectCreationSchema: solutionDescription accepts 20 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ solutionDescription: "a".repeat(20) })).toEqual([]));
});

describe("projectCreationSchema: solutionDescription accepts 2000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ solutionDescription: "a".repeat(2000) })).toEqual([]));
});

describe("projectCreationSchema: solutionDescription rejects 2001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ solutionDescription: "a".repeat(2001) })).toContain("solutionDescription"));
});

describe("projectCreationSchema: expectedOutcome accepts 1000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ expectedOutcome: "a".repeat(1000) })).toEqual([]));
});

describe("projectCreationSchema: expectedOutcome rejects 1001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ expectedOutcome: "a".repeat(1001) })).toContain("expectedOutcome"));
});

describe("projectCreationSchema: technologyStack rejects 0 items", () => {
  it("rejects at the minimum edge", () => expect(failed({ technologyStack: Array(0).fill("x") })).toContain("technologyStack"));
});

describe("projectCreationSchema: technologyStack accepts 1 items", () => {
  it("accepts at the minimum edge", () => expect(failed({ technologyStack: Array(1).fill("x") })).toEqual([]));
});

describe("projectCreationSchema: technologyStack accepts 20 items", () => {
  it("accepts at the maximum edge", () => expect(failed({ technologyStack: Array(20).fill("x") })).toEqual([]));
});

describe("projectCreationSchema: technologyStack rejects 21 items", () => {
  it("rejects at the maximum edge", () => expect(failed({ technologyStack: Array(21).fill("x") })).toContain("technologyStack"));
});
