import { describe, it, expect } from "vitest";
import { profileEditSchema } from "@/lib/validation/profile";

const base = { displayName: "Asha Rao", slug: "asha-rao" };
const failed = (patch: object) => profileEditSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("profileEditSchema: displayName rejects 1 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ displayName: "a".repeat(1) })).toContain("displayName"));
});

describe("profileEditSchema: displayName accepts 2 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ displayName: "a".repeat(2) })).toEqual([]));
});

describe("profileEditSchema: displayName accepts 60 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ displayName: "a".repeat(60) })).toEqual([]));
});

describe("profileEditSchema: displayName rejects 61 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ displayName: "a".repeat(61) })).toContain("displayName"));
});

describe("profileEditSchema: slug rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ slug: "a".repeat(2) })).toContain("slug"));
});

describe("profileEditSchema: slug accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ slug: "a".repeat(3) })).toEqual([]));
});

describe("profileEditSchema: slug accepts 30 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ slug: "a".repeat(30) })).toEqual([]));
});

describe("profileEditSchema: slug rejects 31 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ slug: "a".repeat(31) })).toContain("slug"));
});

describe("profileEditSchema: bio accepts 500 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ bio: "a".repeat(500) })).toEqual([]));
});

describe("profileEditSchema: bio rejects 501 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ bio: "a".repeat(501) })).toContain("bio"));
});

describe("profileEditSchema: programme accepts 100 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ programme: "a".repeat(100) })).toEqual([]));
});

describe("profileEditSchema: programme rejects 101 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ programme: "a".repeat(101) })).toContain("programme"));
});

describe("profileEditSchema: studyYear rejects 0", () => {
  it("rejects at the minimum edge", () => expect(failed({ studyYear: 0 })).toContain("studyYear"));
});

describe("profileEditSchema: studyYear accepts 1", () => {
  it("accepts at the minimum edge", () => expect(failed({ studyYear: 1 })).toEqual([]));
});

describe("profileEditSchema: studyYear accepts 5", () => {
  it("accepts at the maximum edge", () => expect(failed({ studyYear: 5 })).toEqual([]));
});

describe("profileEditSchema: studyYear rejects 6", () => {
  it("rejects at the maximum edge", () => expect(failed({ studyYear: 6 })).toContain("studyYear"));
});

describe("profileEditSchema: skills accepts 30 items", () => {
  it("accepts at the maximum edge", () => expect(failed({ skills: Array(30).fill("x") })).toEqual([]));
});

describe("profileEditSchema: skills rejects 31 items", () => {
  it("rejects at the maximum edge", () => expect(failed({ skills: Array(31).fill("x") })).toContain("skills"));
});

describe("profileEditSchema: interests accepts 30 items", () => {
  it("accepts at the maximum edge", () => expect(failed({ interests: Array(30).fill("x") })).toEqual([]));
});

describe("profileEditSchema: interests rejects 31 items", () => {
  it("rejects at the maximum edge", () => expect(failed({ interests: Array(31).fill("x") })).toContain("interests"));
});
