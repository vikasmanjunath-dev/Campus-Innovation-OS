import { describe, it, expect } from "vitest";
import { signupSchema } from "@/lib/validation/auth";

const base = { email: "a@college.edu", password: "password1", displayName: "Asha Rao", role: "student", institutionId: "11111111-1111-4111-8111-111111111111", departmentId: "11111111-1111-4111-8111-111111111111", slug: "asha-rao" };
const failed = (patch: object) => signupSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("signupSchema: password rejects 7 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ password: "a".repeat(7) })).toContain("password"));
});

describe("signupSchema: password accepts 8 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ password: "a".repeat(8) })).toEqual([]));
});

describe("signupSchema: password accepts 128 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ password: "a".repeat(128) })).toEqual([]));
});

describe("signupSchema: password rejects 129 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ password: "a".repeat(129) })).toContain("password"));
});

describe("signupSchema: displayName rejects 1 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ displayName: "a".repeat(1) })).toContain("displayName"));
});

describe("signupSchema: displayName accepts 2 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ displayName: "a".repeat(2) })).toEqual([]));
});

describe("signupSchema: displayName accepts 60 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ displayName: "a".repeat(60) })).toEqual([]));
});

describe("signupSchema: displayName rejects 61 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ displayName: "a".repeat(61) })).toContain("displayName"));
});

describe("signupSchema: slug rejects 2 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ slug: "a".repeat(2) })).toContain("slug"));
});

describe("signupSchema: slug accepts 3 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ slug: "a".repeat(3) })).toEqual([]));
});

describe("signupSchema: slug accepts 30 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ slug: "a".repeat(30) })).toEqual([]));
});

describe("signupSchema: slug rejects 31 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ slug: "a".repeat(31) })).toContain("slug"));
});
