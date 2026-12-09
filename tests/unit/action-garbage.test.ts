// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: () => {}, revalidateTag: () => {} }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => {} }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => { throw Object.assign(new Error("NEXT_REDIRECT"), { digest: `NEXT_REDIRECT;${to}` }); },
  notFound: () => { throw new Error("NEXT_NOT_FOUND"); },
}));

import * as admin from "@/lib/admin/actions";
import * as auth from "@/lib/auth/actions";
import * as collaboration from "@/lib/collaboration/actions";
import * as department from "@/lib/department/actions";
import * as mentor from "@/lib/mentor/actions";
import * as notifications from "@/lib/notifications/actions";
import * as points from "@/lib/points/actions";
import * as profile from "@/lib/profile/actions";
import * as project from "@/lib/project/actions";
import * as milestones from "@/lib/project/milestones";
import * as lifecycle from "@/lib/profile/lifecycle";

// Hostile arguments every public action must survive: refuse or ignore them, never crash on an undefined value.
const huge = "x".repeat(200_000);
const inputs: unknown[][] = [
  [], [null], [undefined], [{}], [[]], ["1' OR '1'='1"], [huge], [{ id: huge, title: huge }], [-1, NaN], [{ __proto__: { admin: true } }], ["\u0000‮"],
];
const modules = { admin, auth, collaboration, department, mentor, notifications, points, profile, project, milestones, lifecycle };

describe("server actions given hostile input", () => {
  for (const [mod, exports] of Object.entries(modules)) {
    for (const [name, fn] of Object.entries(exports as Record<string, unknown>)) {
      if (typeof fn !== "function" || !/Action$|^[a-z]+[A-Z]/.test(name)) continue;
      it(`${mod}.${name} fails in a controlled way`, async () => {
        for (const args of inputs) {
          try {
            await (fn as (...a: unknown[]) => Promise<unknown>)(...args);
          } catch (e) {
            // A refusal is an Error with a message (or the framework redirect). A crash on undefined is a TypeError.
            expect(e, `${name}(${JSON.stringify(args).slice(0, 60)})`).toBeInstanceOf(Error);
            expect(e, `${name} crashed`).not.toBeInstanceOf(TypeError);
            expect(e).not.toBeInstanceOf(ReferenceError);
          }
        }
      });
    }
  }
});
