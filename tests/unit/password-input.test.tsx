import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PasswordInput } from "@/components/ui/password-input";

describe("PasswordInput", () => {
  it("hides the value by default and offers a toggle", () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Show password" })).toHaveAttribute("aria-pressed", "false");
  });

  it("reveals and hides the value, announcing the pressed state", () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />);
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    const hide = screen.getByRole("button", { name: "Hide password" });
    expect(hide).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(hide);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  it("keeps the toggle from submitting a surrounding form", () => {
    render(<form><PasswordInput aria-label="Password" /></form>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("forwards its ref to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<PasswordInput ref={ref} aria-label="Password" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});
