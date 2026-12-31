import { describe, it, expect } from "vitest";
import { institutionSchema } from "@/lib/validation/institution";

const base = { id: "11111111-1111-4111-8111-111111111111", name: "City College", domains: "college.edu" };
const failed = (patch: object) => institutionSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("institutionSchema: name rejects 1 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ name: "a".repeat(1) })).toContain("name"));
});

describe("institutionSchema: name accepts 2 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ name: "a".repeat(2) })).toEqual([]));
});

describe("institutionSchema: name accepts 120 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ name: "a".repeat(120) })).toEqual([]));
});

describe("institutionSchema: name rejects 121 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ name: "a".repeat(121) })).toContain("name"));
});

describe("institutionSchema: domains accepts 500 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ domains: "a".repeat(496) + ".edu" })).toEqual([]));
});

describe("institutionSchema: domains rejects 501 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ domains: "a".repeat(497) + ".edu" })).toContain("domains"));
});
