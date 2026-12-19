# Inactivity nudge

Tells the owner of a project that has gone quiet, using the same rule the department uses.

## Rule
- `getInactivityNudge` (`lib/inactivity-nudge.ts`) returns whole days and a message when a project is older than `STALE_DAYS` (30) since its last activity, else null.
- It reuses `isStale`, so exactly 30 days is still active, a missing or unreadable date is never stale, and a future date (clock skew) is never stale. Archived projects never get a nudge.
- A test loops statuses and ages to keep it equal to the department's `isStalled`.

## Last activity
`components/projects/inactivity-nudge.tsx` takes the newest of: the project's own update, its stage history dates, and completed milestone dates. Work logged anywhere resets the clock.

## Behaviour
- Hidden until milestones have loaded, so it never flashes for a project with recent work.
- If the milestone load fails it falls back to the dates it has.
- A polite `role="status"` line, never a blocking dialog.
- Shown on `app/dashboard/student/projects/[id]/page.tsx` under the stage journey.

## Tests
`inactivity-nudge.test.ts`, `inactivity-nudge-component.test.tsx`. Note: a rejecting `vi.fn` leaks its tracked result as an unhandled rejection in this Vitest version, so the failure case uses a plain rejecting factory.
