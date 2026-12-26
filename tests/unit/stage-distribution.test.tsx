import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StageDistribution } from "@/components/ui/stage-distribution";
import type { LifecycleStage } from "@/types";

const p = (s: LifecycleStage) => ({ current_stage: s });

describe("StageDistribution", () => {
  it("lists every stage with its count and share as text", () => {
    render(<StageDistribution projects={[p("idea"), p("idea"), p("pilot"), p("launched")]} />);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual(["Idea 2 (50%)", "Prototype 0 (0%)", "Validation 0 (0%)", "Pilot 1 (25%)", "Launched 1 (25%)"]);
  });

  it("draws a segment only for stages that have projects", () => {
    const { container } = render(<StageDistribution projects={[p("idea"), p("pilot")]} />);
    expect([...container.querySelectorAll("[data-stage]")].map((e) => e.getAttribute("data-stage"))).toEqual(["idea", "pilot"]);
  });

  it("hides the decorative bar from assistive technology", () => {
    const { container } = render(<StageDistribution projects={[p("idea")]} />);
    expect(container.querySelector("[aria-hidden=true]")).not.toBeNull();
  });

  it("renders an empty pipeline without segments or NaN", () => {
    const { container } = render(<StageDistribution projects={[]} />);
    expect(container.querySelectorAll("[data-stage]")).toHaveLength(0);
    expect(container.textContent).not.toMatch(/NaN/);
  });
});
