import { describe, expect, it } from "vitest";
import { z } from "zod";
import { signupSchema } from "@/lib/validation/auth";
import { publishOpportunitySchema } from "@/lib/validation/collaboration";
import { projectCreationSchema } from "@/lib/validation/project";

const INTERNAL = /expected|received|Invalid input|Too (big|small)/;
const messages = (schema: z.ZodType, value: unknown) => {
  const r = schema.safeParse(value);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe("validation wording", () => {
  it.each([
    ["sign up, nothing filled", signupSchema, {}],
    ["sign up, too long", signupSchema, { displayName: "x".repeat(200), slug: "y".repeat(200) }],
    ["publish an opening, number cleared", publishOpportunitySchema, { spotsAvailable: NaN, requiredSkills: "x" }],
    ["new project, nothing filled", projectCreationSchema, {}],
  ])("%s never shows internal text", (_name, schema, value) => {
    const shown = messages(schema, value);
    expect(shown.length).toBeGreaterThan(0);
    for (const m of shown) expect(m).not.toMatch(INTERNAL);
  });

  it("keeps the message written for a field", () => {
    expect(messages(z.string().min(5, "Say a little more"), "a")).toEqual(["Say a little more"]);
  });
});
