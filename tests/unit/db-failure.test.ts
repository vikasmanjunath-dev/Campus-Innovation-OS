// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

const ID = "11111111-1111-4111-8111-111111111111";
const boom = { data: null, count: null, error: { message: "boom", code: "XX000" } };
const chain = (): any =>
  new Proxy(function () {}, {
    get: (_t, key) => (key === "then" ? (ok: (v: unknown) => unknown) => Promise.resolve(boom).then(ok) : () => chain()),
  });
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    from: () => chain(),
    rpc: () => chain(),
    storage: { from: () => chain() },
    auth: new Proxy({ getUser: async () => ({ data: { user: { id: ID, email: "a@x.edu", user_metadata: {} } }, error: null }) } as any, {
      get: (t, k: string) => t[k] ?? (async () => ({ data: {}, error: { message: "boom" } })),
    }),
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from: () => chain(), rpc: () => chain(), auth: { admin: new Proxy({}, { get: () => async () => boom }) } }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [], set: vi.fn(), get: () => undefined, delete: vi.fn() }), headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), notFound: vi.fn() }));
vi.mock("@/lib/site", async (orig) => ({ ...(await orig<object>()), isDemoMode: false }));


/** Reads and writes that must never look like success or "nothing there" when the database is down. */
const CASES: [string, string, unknown[]][] = [
  ["auth/actions", "getSignupDepartmentsAction", []],
  ["auth/password", "getMembershipStatusAction", []],
  ["admin/actions", "listMembershipsAction", []],
  ["admin/actions", "listAuditAction", []],
  ["admin/actions", "listDepartmentsAction", []],
  ["admin/actions", "createDepartmentAction", [{ name: "Civil", code: "CIV" }]],
  ["department/actions", "getDepartmentListsAction", []],
  ["department/actions", "getDepartmentAnalyticsAction", [{ dateRange: "all" }]],
  ["department/actions", "exportDepartmentPulseCSVAction", [{ dateRange: "all" }]],
  ["mentor/achievements", "getAchievementQueueAction", []],
  ["mentor/actions", "getMentorQueueAction", []],
  ["notifications/actions", "getAllNotificationsAction", []],
  ["notifications/actions", "getNotificationsAction", []],
  ["notifications/actions", "markNotificationsReadAction", []],
  ["profile/deletion", "setDeletionRequestAction", [true]],
  ["profile/deletion", "setDeletionRequestAction", [false]],
  ["points/actions", "getProjectPointsAction", [ID]],
  ["profile/actions", "getPublicProfile", ["some-one"]],
  ["profile/deletion", "getMyDeletionRequestAction", []],
];

describe("a failing database is an error, not an empty or successful answer", () => {
  it.each(CASES)("%s %s", async (file, name, args) => {
    const fn = (await import(/* @vite-ignore */ `../../lib/${file}`))[name] as (...a: unknown[]) => Promise<any>;
    expect(typeof fn).toBe("function");
    const result = await fn(...args).catch(() => "threw");
    if (result !== "threw") expect(result).toMatchObject({ success: false });
  });
});
