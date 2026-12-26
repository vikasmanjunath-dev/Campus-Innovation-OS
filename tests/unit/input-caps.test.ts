import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "@/lib/validation/auth";
import { profileEditSchema } from "@/lib/validation/profile";
import { stageReviewDecisionSchema } from "@/lib/validation/mentor";
import { projectCreationSchema } from "@/lib/validation/project";

const long = `${"a".repeat(250)}@x.edu`;
const rejects = (schema: { safeParse: (v: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[] }[] } } }, value: object, field: string) => {
  const r = schema.safeParse(value);
  expect(r.success).toBe(false);
  expect(r.error!.issues.map((i) => String(i.path[0]))).toContain(field);
};

describe("free text and lists have an upper size", () => {
  it("rejects an email over 254 characters", () => {
    rejects(loginSchema, { email: long, password: "password123" }, "email");
    rejects(signupSchema, { email: long, password: "password123" }, "email");
  });
  it("rejects more than 30 skills or interests", () => {
    const many = Array.from({ length: 31 }, (_, i) => `s${i}`);
    rejects(profileEditSchema, { skills: many }, "skills");
    rejects(profileEditSchema, { interests: many }, "interests");
  });
  it("rejects an oversized review request id", () => {
    rejects(stageReviewDecisionSchema, { requestId: "r".repeat(65) }, "requestId");
  });
});

it("rejects an over-long web address and more than 20 technologies", () => {
  rejects(profileEditSchema, { githubUrl: `https://x.dev/${"a".repeat(200)}` }, "githubUrl");
  rejects(projectCreationSchema, { technologyStack: Array.from({ length: 21 }, (_, i) => `t${i}`) }, "technologyStack");
});
