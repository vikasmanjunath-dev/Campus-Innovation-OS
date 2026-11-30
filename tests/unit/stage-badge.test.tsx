import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StageBadge } from "@/components/ui/stage-badge";
import { LifecycleStage } from "@/types";

describe("StageBadge component", () => {
  const stages: { stage: LifecycleStage; label: string; step: string }[] = [
    { stage: "idea", label: "Idea", step: "1" },
    { stage: "prototype", label: "Prototype", step: "2" },
    { stage: "validation", label: "Validation", step: "3" },
    { stage: "pilot", label: "Pilot", step: "4" },
    { stage: "launched", label: "Launched", step: "5" },
  ];

  stages.forEach(({ stage, label, step }) => {
    it(`renders stage ${stage} with correct label "${label}" and step ${step}`, () => {
      render(<StageBadge stage={stage} />);
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.getByText(step)).toBeInTheDocument();
    });
  });

  it("can hide step number when stepNumber is false", () => {
    render(<StageBadge stage="prototype" stepNumber={false} />);
    expect(screen.getByText("Prototype")).toBeInTheDocument();
    expect(screen.queryByText("2")).not.toBeInTheDocument();
  });
});
