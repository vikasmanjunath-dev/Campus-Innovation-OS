/** What a student still has to do to count as having a complete profile (KR2.3, scripts/pilot-metrics.sql). */
export interface NextStepsInput {
  bio?: string | null;
  programme?: string | null;
  studyYear?: number | null;
  skills?: string[] | null;
  /** A submitted project or at least one evidence file. */
  hasWork: boolean;
}

export type NextStepId = "bio" | "programme" | "skills" | "work";

export function nextSteps(p: NextStepsInput) {
  const steps: { id: NextStepId; label: string; done: boolean }[] = [
    { id: "bio", label: "Write a short bio", done: !!p.bio?.trim() },
    { id: "programme", label: "Add your programme and year", done: !!p.programme?.trim() && p.studyYear != null },
    { id: "skills", label: "List your skills", done: !!p.skills?.length },
    { id: "work", label: "Submit a project or evidence", done: p.hasWork },
  ];
  return steps;
}
