import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SignUpPage from "@/app/(auth)/signup/page";
import LoginPage from "@/app/(auth)/login/page";

const api = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: api.push, refresh: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/auth/actions", () => ({ signInAction: api.signIn, signUpAction: api.signUp, getSignupDepartmentsAction: vi.fn(async () => []) }));

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => act(async () => { fireEvent.submit(document.querySelector("form")!); });

beforeEach(() => { api.signIn.mockReset(); api.push.mockReset(); });

describe("sign up and sign in", () => {
  it("suggests a handle that fits the limit for a long name", async () => {
    render(<SignUpPage />);
    await act(async () => type(/full name/i, "Venkata Subramanya Krishnamurthy Rao"));
    const handle = (screen.getByLabelText(/public profile handle/i) as HTMLInputElement).value;
    expect(handle).toBe("venkata-subramanya-krishnamurt");
    expect(handle.length).toBeLessThanOrEqual(30);
  });

  it("stays busy after a successful sign in and recovers after a refused one", async () => {
    api.signIn.mockResolvedValueOnce({ success: false, error: "Wrong password." });
    render(<LoginPage />);
    type(/email/i, "a@college.edu");
    fireEvent.change(document.querySelector('input[autocomplete="current-password"]')!, { target: { value: "password-123" } });
    await submit();
    const button = screen.getByRole("button", { name: /sign in|signing in/i }) as HTMLButtonElement;
    expect(screen.getByText("Wrong password.")).toBeTruthy();
    expect(button.disabled).toBe(false);
    api.signIn.mockResolvedValue({ success: true, redirectTo: "/dashboard/student" });
    await submit();
    expect(api.push).toHaveBeenCalledWith("/dashboard/student");
    expect(button.disabled).toBe(true);
  });

  it("shows why sign up was refused, and a plain message if the request itself fails", async () => {
    api.signUp.mockResolvedValueOnce({ success: false, error: "That handle is taken." }).mockRejectedValueOnce(new Error("offline"));
    render(<SignUpPage />);
    type(/full name/i, "Asha Rao");
    type(/email/i, "asha@college.edu");
    fireEvent.change(document.querySelector('input[autocomplete="new-password"]')!, { target: { value: "password-123" } });
    await submit();
    expect(screen.getByText("That handle is taken.")).toBeTruthy();
    await submit();
    expect(screen.getByText(/something went wrong on our side/i)).toBeTruthy();
    expect((screen.getByRole("button", { name: /create account/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});
