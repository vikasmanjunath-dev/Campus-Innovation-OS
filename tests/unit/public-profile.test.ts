import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/site", async (load) => ({ ...(await load<typeof import("@/lib/site")>()), isDemoMode: true }));

import { adminDemo } from "@/lib/admin/store";
import { getPublicProfile } from "@/lib/profile/actions";
import { publicProjectsAction } from "@/lib/project/explore";

describe("public profile in demo mode", () => {
  afterEach(() => {
    adminDemo.institution.public_profiles_allowed = true;
  });

  it("shows only verified public work", async () => {
    const { achievements } = await getPublicProfile("aarav-sharma");
    expect(achievements.every((a) => a.verification_status === "verified" && a.visibility === "public")).toBe(true);
  });

  it("lists projects with the public fields only", async () => {
    for (const project of await publicProjectsAction("aarav-sharma")) {
      expect(Object.keys(project).sort()).toEqual(["current_stage", "id", "problem_statement", "technology_stack", "title"]);
    }
  });

  it("finds nothing for an unknown handle", async () => {
    expect(await getPublicProfile("nobody-here")).toMatchObject({ profile: null, isPrivate: false });
    expect(await publicProjectsAction("nobody-here")).toEqual([]);
  });

  it("hides everything when the institution turns public profiles off", async () => {
    adminDemo.institution.public_profiles_allowed = false;
    expect(await getPublicProfile("aarav-sharma")).toMatchObject({ profile: null, isPrivate: true });
    expect(await publicProjectsAction("aarav-sharma")).toEqual([]);
  });
});
