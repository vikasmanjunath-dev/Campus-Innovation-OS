/** SAMPLE class for the teacher demo. Invented projects and teams: no real students, colleges or companies. */
export const MILESTONES = ["Proposal", "Prototype", "Review 1", "Review 2", "Final"] as const;

export type ClassProject = { id: number; title: string; done: number; lastCommitDays: number; blocker: string | null };
export type ProjectStatus = "on-track" | "at-risk" | "done";
export const STATUS_LABEL: Record<ProjectStatus, string> = { "on-track": "On track", "at-risk": "At risk", done: "Done" };

export const CLASS: readonly ClassProject[] = [
  { id: 0, title: "Canteen queue estimator", done: 5, lastCommitDays: 2, blocker: null },
  { id: 1, title: "Lab asset tracker", done: 3, lastCommitDays: 1, blocker: null },
  { id: 2, title: "Attendance by QR", done: 2, lastCommitDays: 9, blocker: null },
  { id: 3, title: "Campus bus ETA", done: 4, lastCommitDays: 3, blocker: null },
  { id: 4, title: "Notes search engine", done: 1, lastCommitDays: 12, blocker: "Waiting for dataset access" },
  { id: 5, title: "Plant watering node", done: 5, lastCommitDays: 4, blocker: null },
  { id: 6, title: "Library seat finder", done: 3, lastCommitDays: 2, blocker: null },
  { id: 7, title: "Timetable clash checker", done: 2, lastCommitDays: 5, blocker: "Merge conflicts on main" },
  { id: 8, title: "Energy meter logger", done: 4, lastCommitDays: 6, blocker: null },
  { id: 9, title: "Sign-language flashcards", done: 5, lastCommitDays: 1, blocker: null },
  { id: 10, title: "Hostel complaint desk", done: 1, lastCommitDays: 8, blocker: null },
  { id: 11, title: "Alumni Q&A board", done: 3, lastCommitDays: 2, blocker: null },
];

/** Done = all five milestones signed off. At risk = no commit for 7+ days, or a blocker is open. */
export function statusOf(p: ClassProject): ProjectStatus {
  if (p.done >= MILESTONES.length) return "done";
  return p.lastCommitDays >= 7 || p.blocker ? "at-risk" : "on-track";
}

export const teamName = (p: ClassProject) => `Team ${String(p.id + 1).padStart(2, "0")}`;

export function nudgeText(p: ClassProject): string {
  const next = MILESTONES[Math.min(p.done, MILESTONES.length - 1)];
  const gap = p.lastCommitDays === 1 ? "1 day ago" : `${p.lastCommitDays} days ago`;
  return `Hi ${teamName(p)}. Your ${next} milestone is next. The last commit was ${gap}.${p.blocker ? ` I see "${p.blocker}".` : ""} What is blocking you? Reply here before Friday.`;
}

export function counts() {
  const c: Record<ProjectStatus, number> = { "on-track": 0, "at-risk": 0, done: 0 };
  CLASS.forEach((p) => c[statusOf(p)]++);
  return c;
}
