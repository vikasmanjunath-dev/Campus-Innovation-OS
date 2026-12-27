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

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/** "3 days overdue", "Today", "Tomorrow", "In 5 days". */
export function relativeLabel(due: string, today: string): string {
  const delta = daysBetween(today, due);
  if (delta < 0) return `${days(-delta)} overdue`;
  if (delta === 0) return "Today";
  return delta === 1 ? "Tomorrow" : `In ${days(delta)}`;
}

/** The projects that appear, once each, by name. */
export function projectsIn(items: Deadline[]): { id: string; title: string }[] {
  const seen = new Map(items.map((i) => [i.project_id, i.project_title]));
  return [...seen].map(([id, title]) => ({ id, title })).sort((a, b) => a.title.localeCompare(b.title));
}

/** Narrows by project ("" means all) and by words in the milestone or project title. */
export function filterDeadlines(items: Deadline[], projectId: string, query: string): Deadline[] {
  const q = query.trim().toLowerCase();
  return items.filter(
    (i) => (!projectId || i.project_id === projectId) && `${i.title} ${i.project_title}`.toLowerCase().includes(q)
  );
}

/** Deadlines keyed by their day, for calendar cells. */
export function byDay(items: Deadline[]): Map<string, Deadline[]> {
  const days = new Map<string, Deadline[]>();
  for (const item of sortDeadlines(items)) days.set(item.due_on, [...(days.get(item.due_on) ?? []), item]);
  return days;
}
