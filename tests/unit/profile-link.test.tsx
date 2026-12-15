import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Dashboard from "@/app/dashboard/student/page";
import Settings from "@/app/dashboard/student/settings/page";

// A real backend that has not answered yet: every server action stays pending.
const { pending } = vi.hoisted(() => ({
  pending: async (original: () => Promise<unknown>) =>
    Object.fromEntries(Object.keys((await original()) as object).map((name) => [name, () => new Promise<never>(() => {})])),
}));
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/profile/actions", pending);
vi.mock("@/lib/project/actions", pending);
vi.mock("@/lib/project/milestones", pending);
vi.mock("@/lib/collaboration/actions", pending);
vi.mock("@/lib/notifications/actions", pending);

describe("before the profile has loaded", () => {
  it.each([["dashboard", Dashboard], ["settings", Settings]])("the %s does not link to an empty public address", (_name, Page) => {
    render(<Page />);
    expect([...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter((h) => h === "/u" || h === "/u/")).toEqual([]);
  });
});
