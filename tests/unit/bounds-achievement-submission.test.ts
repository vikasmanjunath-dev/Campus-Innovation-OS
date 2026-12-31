import { describe, it, expect } from "vitest";
import { achievementSubmissionSchema } from "@/lib/validation/profile";

const base = { title: "Hack win", achievementType: "hackathon", achievedOn: "2025-01-15", description: "d".repeat(30) };
const failed = (patch: object) => achievementSubmissionSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("achievementSubmissionSchema: title rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ title: "a".repeat(2) })).toContain("title"));
});

describe("achievementSubmissionSchema: title accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ title: "a".repeat(3) })).toEqual([]));
});

describe("achievementSubmissionSchema: title accepts 120 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ title: "a".repeat(120) })).toEqual([]));
});

describe("achievementSubmissionSchema: title rejects 121 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ title: "a".repeat(121) })).toContain("title"));
});

describe("achievementSubmissionSchema: description rejects 9 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ description: "a".repeat(9) })).toContain("description"));
});

describe("achievementSubmissionSchema: description accepts 10 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ description: "a".repeat(10) })).toEqual([]));
});

describe("achievementSubmissionSchema: description accepts 1000 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ description: "a".repeat(1000) })).toEqual([]));
});

describe("achievementSubmissionSchema: description rejects 1001 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ description: "a".repeat(1001) })).toContain("description"));
});

describe("achievementSubmissionSchema: evidenceFileName accepts 255 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceFileName: "a".repeat(255) })).toEqual([]));
});

describe("achievementSubmissionSchema: evidenceFileName rejects 256 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceFileName: "a".repeat(256) })).toContain("evidenceFileName"));
});

describe("achievementSubmissionSchema: evidenceFileSize accepts 10485760", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceFileSize: 10485760 })).toEqual([]));
});

describe("achievementSubmissionSchema: evidenceFileSize rejects 10485761", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceFileSize: 10485761 })).toContain("evidenceFileSize"));
});

describe("achievementSubmissionSchema: evidenceStoragePath accepts 512 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(512) })).toEqual([]));
});

describe("achievementSubmissionSchema: evidenceStoragePath rejects 513 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ evidenceStoragePath: "a".repeat(513) })).toContain("evidenceStoragePath"));
});
