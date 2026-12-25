import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UserMenu } from "@/components/navigation/user-menu";
import { ToastProvider } from "@/components/ui/toast";
import { ROLES } from "@/components/navigation/nav-config";

vi.mock("@/components/theme/theme-toggle", () => ({ ThemeToggle: () => null, ThemeSegmented: () => null }));
const nav = vi.hoisted(() => ({ push: vi.fn(), signOut: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: nav.push }), usePathname: () => "/" }));
vi.mock("@/lib/auth/actions", () => ({ signOutAction: nav.signOut }));

const open = () => {
  render(
    <ToastProvider>
      <UserMenu name="Asha" role={Object.values(ROLES)[0]!} />
    </ToastProvider>
  );
  fireEvent.click(screen.getByRole("button", { name: /account menu/i }));
};

describe("account menu", () => {
  it("closes on Escape", () => {
    open();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Account" })).toBeNull();
  });

  it("goes to sign in only after signing out succeeds, and says when it fails", async () => {
    nav.signOut.mockRejectedValueOnce(new Error("offline"));
    open();
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));
    expect(await screen.findByText("Couldn’t sign out")).toBeTruthy();
    expect(nav.push).not.toHaveBeenCalled();
    nav.signOut.mockResolvedValueOnce(undefined);
    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));
    await vi.waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login"));
  });
});
