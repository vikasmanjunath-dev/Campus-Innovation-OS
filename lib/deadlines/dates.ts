const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar day written as "2026-12-09". Rejects rollovers such as 30 February. */
export function isDay(value: string): boolean {
  if (!DAY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
