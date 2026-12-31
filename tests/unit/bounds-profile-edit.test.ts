import { describe, it, expect } from "vitest";
import { profileEditSchema } from "@/lib/validation/profile";

const base = { displayName: "Asha Rao", slug: "asha-rao" };
const failed = (patch: object) => profileEditSchema.safeParse({ ...base, ...patch }).error?.issues.map((i) => i.path[0]) ?? [];

describe("profileEditSchema: displayName rejects 1 characters", () => {
  it("rejects at the minimum edge", () => expect(failed({ displayName: "a".repeat(1) })).toContain("displayName"));
});
