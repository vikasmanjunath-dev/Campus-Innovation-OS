/** Matches the review target in goals.md (KR3.1). */
export const OVERDUE_DAYS = 7;

export const overdueCutoff = (now = new Date()) => new Date(now.getTime() - OVERDUE_DAYS * 86_400_000).toISOString();

export const daysWaiting = (submittedAt: string, now = new Date()) =>
  Math.floor((now.getTime() - new Date(submittedAt).getTime()) / 86_400_000);
