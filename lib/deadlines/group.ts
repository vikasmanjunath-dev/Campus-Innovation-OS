import { addDays, daysBetween } from "./dates";
import type { Deadline } from "./types";

export type Bucket = "overdue" | "today" | "week" | "later";

export const BUCKETS: { id: Bucket; label: string }[] = [
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Due today" },
  { id: "week", label: "Next 7 days" },
  { id: "later", label: "Later" },
];

export function bucketOf(due: string, today: string): Bucket {
  if (due < today) return "overdue";
  if (due === today) return "today";
  return due <= addDays(today, 7) ? "week" : "later";
}

/** Soonest first; ties by project then title, so the order never shuffles between loads. */
export function sortDeadlines(items: Deadline[]): Deadline[] {
  return [...items].sort((a, b) =>
    a.due_on.localeCompare(b.due_on) || a.project_title.localeCompare(b.project_title) || a.title.localeCompare(b.title)
  );
}

export function groupByBucket(items: Deadline[], today: string): Record<Bucket, Deadline[]> {
  const groups: Record<Bucket, Deadline[]> = { overdue: [], today: [], week: [], later: [] };
  for (const item of sortDeadlines(items)) groups[bucketOf(item.due_on, today)].push(item);
  return groups;
}
