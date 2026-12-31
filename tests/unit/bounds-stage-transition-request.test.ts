import { describe, it, expect } from "vitest";
import { stageTransitionRequestSchema } from "@/lib/validation/project";

const base = { projectId: "11111111-1111-4111-8111-111111111111", fromStage: "idea", toStage: "prototype", progressDescription: "p".repeat(40), evidenceFileName: "a.pdf", evidenceMimeType: "application/pdf", evidenceFileSize: 100, evidenceStoragePath: "u/a.pdf" };
const failed = (patch: object) => stageTransitionRequestSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("stageTransitionRequestSchema: progressDescription rejects 19 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ progressDescription: "a".repeat(19) })).toContain("progressDescription"));
});

describe("stageTransitionRequestSchema: progressDescription accepts 20 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ progressDescription: "a".repeat(20) })).toEqual([]));
});

describe("stageTransitionRequestSchema: progressDescription accepts 2000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ progressDescription: "a".repeat(2000) })).toEqual([]));
});

describe("stageTransitionRequestSchema: progressDescription rejects 2001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ progressDescription: "a".repeat(2001) })).toContain("progressDescription"));
});

describe("stageTransitionRequestSchema: studentNotes accepts 1000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ studentNotes: "a".repeat(1000) })).toEqual([]));
});

describe("stageTransitionRequestSchema: studentNotes rejects 1001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ studentNotes: "a".repeat(1001) })).toContain("studentNotes"));
});

describe("stageTransitionRequestSchema: evidenceFileName rejects 0 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ evidenceFileName: "a".repeat(0) })).toContain("evidenceFileName"));
});

describe("stageTransitionRequestSchema: evidenceFileName accepts 1 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ evidenceFileName: "a".repeat(1) })).toEqual([]));
});

describe("stageTransitionRequestSchema: evidenceFileName accepts 255 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceFileName: "a".repeat(255) })).toEqual([]));
});

describe("stageTransitionRequestSchema: evidenceFileName rejects 256 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceFileName: "a".repeat(256) })).toContain("evidenceFileName"));
});

describe("stageTransitionRequestSchema: evidenceFileSize accepts 10485760", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceFileSize: 10485760 })).toEqual([]));
});

describe("stageTransitionRequestSchema: evidenceFileSize rejects 10485761", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceFileSize: 10485761 })).toContain("evidenceFileSize"));
});

describe("stageTransitionRequestSchema: evidenceStoragePath rejects 0 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(0) })).toContain("evidenceStoragePath"));
});

describe("stageTransitionRequestSchema: evidenceStoragePath accepts 1 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(1) })).toEqual([]));
});

describe("stageTransitionRequestSchema: evidenceStoragePath accepts 512 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(512) })).toEqual([]));
});

describe("stageTransitionRequestSchema: evidenceStoragePath rejects 513 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(513) })).toContain("evidenceStoragePath"));
});
