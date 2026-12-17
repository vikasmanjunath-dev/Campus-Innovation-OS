import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StageFilter } from "@/components/ui/stage-filter";

const counts = { idea: 2, prototype: 0, validation: 1, pilot: 0, launched: 1 };

describe("StageFilter", () => {
  it("lists All with the total and every stage with its count", () => {
    render(<StageFilter value="all" counts={counts} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "All (4)" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Prototype (0)" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByRole("button")).toHaveLength(6);
  });

  it("reports the chosen stage", () => {
    const onChange = vi.fn();
    render(<StageFilter value="all" counts={counts} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Idea (2)" }));
    expect(onChange).toHaveBeenCalledWith("idea");
  });

  it("marks only the selected stage as pressed", () => {
    render(<StageFilter value="validation" counts={counts} onChange={() => {}} />);
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Validation (1)" })).toHaveAttribute("aria-pressed", "true");
  });
});
