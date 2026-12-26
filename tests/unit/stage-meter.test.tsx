import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StageMeter } from "@/components/ui/stage-meter";

describe("StageMeter", () => {
  it("shows the step and exposes the value", () => {
    render(<StageMeter stage="validation" />);
    expect(screen.getByText("Step 3 of 5")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Lifecycle completion" })).toHaveAttribute("aria-valuenow", "50");
  });

  it("is empty at the first stage and full at the last", () => {
    const { rerender } = render(<StageMeter stage="idea" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    rerender(<StageMeter stage="launched" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("passes className to the wrapper", () => {
    const { container } = render(<StageMeter stage="idea" className="mt-2" />);
    expect(container.firstChild).toHaveClass("mt-2");
  });
});
