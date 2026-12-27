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
