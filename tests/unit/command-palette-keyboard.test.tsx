import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/auth/actions", () => ({ signOutAction: vi.fn() }));
vi.mock("@/components/theme/theme-provider", () => ({ useTheme: () => ({ resolved: "light", setTheme: vi.fn() }) }));

import CommandPalette from "@/components/command/command-palette";

Element.prototype.scrollIntoView = vi.fn(); // jsdom has no layout
beforeEach(() => push.mockReset());

describe("command palette", () => {
  it("renders nothing while closed", () => {
    render(<CommandPalette open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("says so when nothing matches", () => {
    render(<CommandPalette open onClose={vi.fn()} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "zzzzqqq" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("opens the highlighted result with Enter and closes", () => {
    const onClose = vi.fn();
    render(<CommandPalette open onClose={onClose} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "review queue" } });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onClose).toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/dashboard/mentor/queue");
  });
});
