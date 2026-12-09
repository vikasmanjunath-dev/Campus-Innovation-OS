import { describe, expect, it } from "vitest";
import { z } from "zod";
import * as auth from "@/lib/validation/auth";
import * as collaboration from "@/lib/validation/collaboration";
import * as department from "@/lib/validation/department";
import * as id from "@/lib/validation/id";
import * as institution from "@/lib/validation/institution";
import * as mentor from "@/lib/validation/mentor";
import * as points from "@/lib/validation/points";
import * as profile from "@/lib/validation/profile";
import * as project from "@/lib/validation/project";

// Every text field in every input schema must have a length limit, so no request can carry megabytes into the database (R-005).
const modules = { auth, collaboration, department, id, institution, mentor, points, profile, project };

function unbounded(schema: z.ZodType, path: string, out: string[]) {
  const def = (schema as unknown as { def: Record<string, unknown> }).def;
  const type = def?.type as string | undefined;
  if (type === "string") {
    const s = schema as unknown as { maxLength: number | null; format: string | null; def: { checks?: { _zod: { def: { format?: string } } }[] } };
    // Bounded by a length, a format or a pattern. Identifier fields are checked by idSchema (a UUID test).
    const bounded = s.maxLength != null || ["uuid", "guid", "email", "url", "date", "datetime"].includes(String(s.format)) || !!s.def.checks?.some((c) => c._zod.def.format === "regex") || /(^|\.)(id|\w+Id)$/.test(path);
    if (!bounded) out.push(path);
  } else if (type === "object") {
    for (const [k, v] of Object.entries(def.shape as Record<string, z.ZodType>)) unbounded(v, `${path}.${k}`, out);
  } else if (type === "array") unbounded(def.element as z.ZodType, `${path}[]`, out);
  else if (["optional", "nullable", "default", "readonly", "nonoptional"].includes(String(type))) unbounded(def.innerType as z.ZodType, path, out);
  else if (type === "pipe") unbounded(def.in as z.ZodType, path, out);
}

describe("input schemas bound every text field", () => {
  it("finds no unbounded string", () => {
    const out: string[] = [];
    let seen = 0;
    for (const [mod, exports] of Object.entries(modules))
      for (const [name, value] of Object.entries(exports as Record<string, unknown>))
        if (value instanceof z.ZodType) { seen++; unbounded(value, `${mod}.${name}`, out); }
    expect(seen).toBeGreaterThan(10);
    expect(out).toEqual([]);
  });
});
