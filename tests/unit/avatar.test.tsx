import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Avatar } from "@/components/ui/avatar";

describe("Avatar", () => {
  it("names the image for screen readers and hides the initials from them", () => {
    render(<Avatar name="Aarav Sharma" />);
    const img = screen.getByRole("img", { name: "Aarav Sharma" });
    expect(img).toHaveTextContent("AS");
    expect(img.querySelector("[aria-hidden=true]")).not.toBeNull();
  });

  it("applies the size classes", () => {
    const { rerender } = render(<Avatar name="A B" size="sm" />);
    expect(screen.getByRole("img")).toHaveClass("h-8", "w-8");
    rerender(<Avatar name="A B" size="lg" />);
    expect(screen.getByRole("img")).toHaveClass("h-14", "w-14");
  });

  it("falls back to U for a blank name and forwards extra props", () => {
    render(<Avatar name="  " data-testid="av" />);
    expect(screen.getByTestId("av")).toHaveTextContent("U");
  });
});
