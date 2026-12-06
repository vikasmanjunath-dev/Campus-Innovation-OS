import { LifecycleStage, ProjectTipItem } from "@/types";

export interface StageGuidance {
  stage: LifecycleStage;
  stageName: string;
  headline: string;
  tips: ProjectTipItem[];
}

export const STAGE_TIPS_DATA: Record<LifecycleStage, StageGuidance> = {
  idea: {
    stage: "idea",
    stageName: "Idea Stage",
    headline: "Formulate a concrete, measurable problem before committing to code.",
    tips: [
      {
        id: "tip-idea-1",
        stage: "idea",
        category: "recommended_action",
        title: "Interview 5 Potential Stakeholders",
        description:
          "Conduct structured 15-minute interviews with students, faculty, or target end-users to validate that the problem is frequent, severe, and unsolved.",
      },
      {
        id: "tip-idea-2",
        stage: "idea",
        category: "recommended_action",
        title: "Map Technical Precedents & Prior Art",
        description:
          "Examine existing GitHub repositories and academic papers. Document why previous approaches fall short in performance, cost, or accessibility.",
      },
      {
        id: "tip-idea-3",
        stage: "idea",
        category: "improvement_suggestion",
        title: "Define 1 Key Outcome Metric",
        description:
          "Instead of broad goals, specify one measurable criterion for success (e.g., 'reduce sensor packet latency under 350ms' or 'cut manual processing time by 50%').",
      },
      {
        id: "tip-idea-4",
        stage: "idea",
        category: "common_mistake",
        title: "Premature Architecture Over-Engineering",
        description:
          "Avoid choosing complex microservice clusters or expensive hardware platforms before establishing basic functional feasibility.",
      },
    ],
  },
  prototype: {
    stage: "prototype",
    stageName: "Prototype Stage",
    headline: "Build the minimal end-to-end slice that proves core feasibility.",
    tips: [
      {
        id: "tip-proto-1",
        stage: "prototype",
        category: "recommended_action",
        title: "Produce an End-to-End Tracer Bullet",
        description:
          "Connect input to output through the entire stack with minimal styling to demonstrate that the technical hypothesis is physically and logically viable.",
      },
      {
        id: "tip-proto-2",
        stage: "prototype",
        category: "recommended_action",
        title: "Record an Uncut 60-Second Demo Video",
        description:
          "Screen record or film the prototype executing its primary workflow without mocked data or static hardcoded outputs.",
      },
      {
        id: "tip-proto-3",
        stage: "prototype",
        category: "improvement_suggestion",
        title: "Establish Unit Test Scaffolding Early",
        description:
          "Add automated tests around core data parsing, algorithmic calculations, and state transitions so revisions don't silently break foundations.",
      },
      {
        id: "tip-proto-4",
        stage: "prototype",
        category: "common_mistake",
        title: "Neglecting Evidence Capture During Assembly",
        description:
          "Take timestamped photos of hardware breadboards, circuit diagrams, and terminal logs as you build; retrofitting evidence for mentor approval is difficult.",
      },
    ],
  },
  validation: {
    stage: "validation",
    stageName: "Validation Stage",
    headline: "Subject your prototype to empirical user testing and quantitative benchmarks.",
    tips: [
      {
        id: "tip-val-1",
        stage: "validation",
        category: "recommended_action",
        title: "Conduct Controlled Trials With Non-Team Users",
        description:
          "Observe 5–10 users interacting with the system without coaching. Log task completion times, failure rates, and points of confusion.",
      },
      {
        id: "tip-val-2",
        stage: "validation",
        category: "recommended_action",
        title: "Measure Empirical Performance Limits",
        description:
          "Run stress tests under realistic network latency, payload variations, or battery drainage to verify system boundaries under real campus conditions.",
      },
      {
        id: "tip-val-3",
        stage: "validation",
        category: "improvement_suggestion",
        title: "Compile User Feedback Into a Prioritized Backlog",
        description:
          "Group observations into critical blockers, usability polish, and future ideas before advancing to departmental pilot deployment.",
      },
      {
        id: "tip-val-4",
        stage: "validation",
        category: "common_mistake",
        title: "Confirmation Bias in Feedback Collection",
        description:
          "Do not ask leading questions like 'Isn't this fast?'. Ask open-ended questions like 'What felt slowest or most counter-intuitive during this task?'.",
      },
    ],
  },
  pilot: {
    stage: "pilot",
    stageName: "Pilot Stage",
    headline: "Deploy in an active campus department or partner lab with real stakeholders.",
    tips: [
      {
        id: "tip-pilot-1",
        stage: "pilot",
        category: "recommended_action",
        title: "Secure Formal Department Host Sign-off",
        description:
          "Obtain written agreement from a lab supervisor, department coordinator, or student council representative sponsoring your trial deployment.",
      },
      {
        id: "tip-pilot-2",
        stage: "pilot",
        category: "recommended_action",
        title: "Establish Incident & Feedback Channels",
        description:
          "Create a clear mechanism (e.g., dedicated chat room or issue tracker) where pilot testers can immediately report runtime failures.",
      },
      {
        id: "tip-pilot-3",
        stage: "pilot",
        category: "improvement_suggestion",
        title: "Track Quantitative Adoption Telemetry",
        description:
          "Monitor daily active users, error frequencies, and task throughput to supply concrete evidence for the final Launched transition request.",
      },
      {
        id: "tip-pilot-4",
        stage: "pilot",
        category: "common_mistake",
        title: "Uncontrolled Scope Creep During Pilot",
        description:
          "Resist adding speculative new features during the pilot. Focus exclusively on stabilizing core uptime, fixing data corruption, and resolving UX friction.",
      },
    ],
  },
  launched: {
    stage: "launched",
    stageName: "Launched Stage",
    headline: "Transition from experimental project to persistent campus infrastructure.",
    tips: [
      {
        id: "tip-launch-1",
        stage: "launched",
        category: "recommended_action",
        title: "Publish Maintenance & Runbook Documentation",
        description:
          "Author deployment instructions, environment variable specifications, and troubleshooting playbooks so junior cohorts can maintain the project.",
      },
      {
        id: "tip-launch-2",
        stage: "launched",
        category: "recommended_action",
        title: "Publish an Institutional Impact Report",
        description:
          "Summarize total hours saved, transactions processed, or research output achieved during pilot and operational phases for HOD review.",
      },
      {
        id: "tip-launch-3",
        stage: "launched",
        category: "improvement_suggestion",
        title: "Open Source Core Artifacts",
        description:
          "Clean up git history, include an MIT/Apache-2.0 license, and publish reproducible build instructions for external peer review.",
      },
      {
        id: "tip-launch-4",
        stage: "launched",
        category: "common_mistake",
        title: "Single-Developer Knowledge Bottlenecks",
        description:
          "Ensure credentials, server access, and code ownership are shared across designated department maintainers rather than a single graduating senior.",
      },
    ],
  },
};

export function getTipsForStage(stage: LifecycleStage): StageGuidance {
  return STAGE_TIPS_DATA[stage] || STAGE_TIPS_DATA.idea;
}
