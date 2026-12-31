import { describe, it, expect } from "vitest";
import { loginSchema } from "@/lib/validation/auth";

const base = { email: "a@college.edu", password: "secret1" };
const failed = (patch: object) => loginSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("loginSchema: password rejects 5 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ password: "a".repeat(5) })).toContain("password"));
});

describe("loginSchema: password accepts 6 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ password: "a".repeat(6) })).toEqual([]));
});

describe("loginSchema: password accepts 128 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ password: "a".repeat(128) })).toEqual([]));
});

describe("loginSchema: password rejects 129 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ password: "a".repeat(129) })).toContain("password"));
});
