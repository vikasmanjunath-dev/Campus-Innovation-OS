import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Segmented } from "@/components/ui/segmented";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

describe("Segmented", () => {
  it("is a labelled radiogroup with only the selected option in the tab order", () => {
    render(<Segmented value="b" onChange={() => {}} options={options} label="Pick" />);
    expect(screen.getByRole("radiogroup", { name: "Pick" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("tabindex", "-1");
  });

  it("selects on click", () => {
    const onChange = vi.fn();
    render(<Segmented value="a" onChange={onChange} options={options} label="Pick" />);
    fireEvent.click(screen.getByRole("radio", { name: "Gamma" }));
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("moves with the arrow keys and wraps at both ends", () => {
    const onChange = vi.fn();
    render(<Segmented value="c" onChange={onChange} options={options} label="Pick" />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Gamma" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("a");
    fireEvent.keyDown(screen.getByRole("radio", { name: "Gamma" }), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("b");
  });

  it("jumps with Home and End and ignores other keys", () => {
    const onChange = vi.fn();
    render(<Segmented value="b" onChange={onChange} options={options} label="Pick" />);
    const beta = screen.getByRole("radio", { name: "Beta" });
    fireEvent.keyDown(beta, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("a");
    fireEvent.keyDown(beta, { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith("c");
    onChange.mockClear();
    fireEvent.keyDown(beta, { key: "x" });
    expect(onChange).not.toHaveBeenCalled();
  });
});
