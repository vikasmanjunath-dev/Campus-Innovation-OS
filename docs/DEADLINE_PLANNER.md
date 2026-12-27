# Deadline planner

Route: `/dashboard/student/deadlines` (student navigation, "Deadlines").

## What it shows
Open milestones that have a due date, across the signed-in student's non-archived projects, up to 500.

| Group | Rule (India time) |
| --- | --- |
| Overdue | due before today |
| Due today | due today |
| Next 7 days | due in 1 to 7 days |
| Later | everything after |

The project filter and search apply to the counts, the list, the calendar and the export alike.

## Calendar export
"Add to calendar" saves `deadlines.ics` (RFC 5545): one all-day event per milestone, with a stable UID so a
re-import updates events. It is a one-off file, not a subscription; export again after changing milestones.

## Code
`lib/deadlines/` (dates, grouping, calendar file, data action), `components/deadlines/`, tests `tests/unit/deadline-*`.
