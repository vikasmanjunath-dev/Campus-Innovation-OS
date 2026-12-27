import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import CommandPalette from "@/components/command/command-palette";

const nav = vi.hoisted(() => ({ push: vi.fn(), signOut: vi.fn(), setTheme: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: nav.push }) }));
vi.mock("@/lib/auth/actions", () => ({ signOutAction: nav.signOut }));
vi.mock("@/components/theme/theme-provider", () => ({ useTheme: () => ({ resolved: "light", setTheme: nav.setTheme }) }));

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});
beforeEach(() => Object.values(nav).forEach((f) => f.mockReset()));

const onClose = vi.fn();
const open = () => render(<CommandPalette open onClose={onClose} />);
const box = () => screen.getByRole("combobox");
const key = (k: string) => act(async () => { fireEvent.keyDown(box(), { key: k }); });
const search = (q: string) => fireEvent.change(box(), { target: { value: q } });
const selected = () => screen.getByRole("option", { selected: true }).textContent;

describe("command palette", () => {
  it("moves with the arrows, stays in range and opens with Enter", async () => {
    open();
    search("review");
    const first = selected();
    await key("ArrowUp");
    expect(selected()).toBe(first);
    await key("ArrowDown");
    expect(selected()).not.toBe(first);
    await key("ArrowUp");
    await key("Enter");
    expect(nav.push).toHaveBeenCalledWith(expect.stringMatching(/^\/dashboard\//));
    expect(onClose).toHaveBeenCalled();
  });

  it("says when nothing matches and Enter does nothing", async () => {
    open();
    search("qqqqzzzz");
    expect(screen.getByText(/no results/i)).toBeTruthy();
    await key("Enter");
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("switches the theme", async () => {
    open();
    search("toggle");
    await key("Enter");
    expect(nav.setTheme).toHaveBeenCalledWith("dark");
  });

  it("goes to sign in only after signing out", async () => {
    nav.signOut.mockResolvedValue(undefined);
    open();
    search("sign out");
    await key("Enter");
    expect(nav.push).toHaveBeenCalledWith("/login");
  });
});

describe("search outside the demo", () => {
  it("lists no sample people or projects", async () => {
    vi.resetModules();
    vi.doMock("@/lib/site", async (orig) => ({ ...(await orig<object>()), isDemoMode: false }));
    const { COMMAND_ITEMS } = await import("@/lib/command-items");
    expect(COMMAND_ITEMS.filter((i) => i.kind === "Person" || i.kind === "Project")).toEqual([]);
    expect(JSON.stringify(COMMAND_ITEMS)).not.toMatch(/Aarav|Radhika|Verma|AeroMesh/);
    expect(COMMAND_ITEMS.length).toBeGreaterThan(10);
    vi.doUnmock("@/lib/site");
  });
});
