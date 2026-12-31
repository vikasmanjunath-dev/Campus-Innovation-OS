import { describe, it, expect } from "vitest";
import { inviteCollaboratorSchema } from "@/lib/validation/collaboration";

const base = { projectId: "11111111-1111-4111-8111-111111111111", inviteeId: "11111111-1111-4111-8111-111111111111", contributionRole: "Designer" };
const failed = (patch: object) => inviteCollaboratorSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("inviteCollaboratorSchema: contributionRole rejects 1 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ contributionRole: "a".repeat(1) })).toContain("contributionRole"));
});

describe("inviteCollaboratorSchema: contributionRole accepts 2 characters", () => {
  it("accepts at the minimum edge", () => expect(failed({ contributionRole: "a".repeat(2) })).toEqual([]));
});

describe("inviteCollaboratorSchema: contributionRole accepts 60 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ contributionRole: "a".repeat(60) })).toEqual([]));
});

describe("inviteCollaboratorSchema: contributionRole rejects 61 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ contributionRole: "a".repeat(61) })).toContain("contributionRole"));
});

describe("inviteCollaboratorSchema: message accepts 500 characters", () => {
  it("accepts at the maximum edge", () => expect(failed({ message: "a".repeat(500) })).toEqual([]));
});

describe("inviteCollaboratorSchema: message rejects 501 characters", () => {
  it("rejects at the maximum edge", () => expect(failed({ message: "a".repeat(501) })).toContain("message"));
});
