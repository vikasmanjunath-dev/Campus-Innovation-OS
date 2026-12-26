import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProgressRing } from "@/components/ui/progress-ring";

describe("ProgressRing", () => {
  it("exposes the rounded value and a default label", () => {
    render(<ProgressRing value={42.6} />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "43");
    expect(bar).toHaveTextContent("43%");
  });

  it("clamps below 0 and above 100", () => {
    const { rerender } = render(<ProgressRing value={-20} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    rerender(<ProgressRing value={250} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("uses a custom label", () => {
    render(<ProgressRing value={10} label="Upload" />);
    expect(screen.getByRole("progressbar", { name: "Upload" })).toBeInTheDocument();
  });

  it("hides exactly the unfilled share of the circle", () => {
    const { container } = render(<ProgressRing value={25} size={52} stroke={4} />);
    const arc = container.querySelectorAll("circle")[1];
    const circumference = 2 * Math.PI * 24;
    expect(Number(arc!.getAttribute("stroke-dashoffset"))).toBeCloseTo(circumference * 0.75, 3);
  });
});
