import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationBell } from "@/components/navigation/notification-bell";

const api = vi.hoisted(() => ({ get: vi.fn(), mark: vi.fn(async () => {}) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@/lib/notifications/actions", () => ({ getNotificationsAction: api.get, markNotificationsReadAction: api.mark }));

const note = { id: "1", message: "Your stage request was approved", href: "/x", read_at: null, created_at: "2026-01-01T00:00:00Z" };

beforeEach(() => {
  api.get.mockReset().mockResolvedValue([note]);
  api.mark.mockClear();
});

describe("notification bell", () => {
  it("counts unread notices, marks them read on open and clears the count on close", async () => {
    render(<NotificationBell />);
    const bell = await screen.findByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(bell);
    expect(api.mark).toHaveBeenCalledOnce();
    expect(screen.getByText(note.message)).toBeTruthy();
    fireEvent.click(bell);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
  });

  it("closes on Escape", async () => {
    render(<NotificationBell />);
    fireEvent.click(await screen.findByRole("button", { name: /unread/ }));
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByText(note.message)).toBeNull();
  });

  it("still renders when loading fails", () => {
    api.get.mockRejectedValue(new Error("offline"));
    render(<NotificationBell />);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
  });
});
