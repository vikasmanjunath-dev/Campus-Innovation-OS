import type { LifecycleStage } from "@/types";

/** Lifecycle model, kept free of heavy imports so marketing pages can use it. */
export const STAGES_ORDER: LifecycleStage[] = [
  "idea",
  "prototype",
  "validation",
  "pilot",
  "launched",
];

export const STAGE_META: Record<
  LifecycleStage,
  { label: string; step: number; description: string; evidenceRequirement: string }
> = {
  idea: {
    label: "Idea",
    step: 1,
    description: "Problem formulation, target users, and proposed technical approach.",
    evidenceRequirement: "Problem statement document, literature review, or user interview notes.",
  },
  prototype: {
    label: "Prototype",
    step: 2,
    description: "Demonstrable initial technical implementation or working hardware/software proof.",
    evidenceRequirement: "Working code repository, architecture diagram, demo video, or prototype photos.",
  },
  validation: {
    label: "Validation",
    step: 3,
    description: "Feedback, testing, benchmarks, or trials with intended end-users.",
    evidenceRequirement: "User feedback survey logs, benchmark performance metrics, or test telemetry.",
  },
  pilot: {
    label: "Pilot",
    step: 4,
    description: "Deployment or trial in a live campus, department, or external partner environment.",
    evidenceRequirement: "Pilot deployment confirmation, department usage data, or partner feedback.",
  },
  launched: {
    label: "Launched",
    step: 5,
    description: "Formally released, adopted on campus, or operationally transitioned.",
    evidenceRequirement: "Final release documentation, adoption metrics, or institutional handover sign-off.",
  },
};
