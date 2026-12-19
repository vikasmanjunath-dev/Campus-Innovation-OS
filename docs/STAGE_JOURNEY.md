# Stage journey

Shows a student where a project sits in the five-stage lifecycle (idea, prototype, validation, pilot, launched) and what the next stage will ask for.

## Pieces
- `lib/stage-journey.ts`: pure function `getStageJourney(stage)` and the guard `isLifecycleStage(value)`. No I/O, safe in server and client code.
- `components/ui/stage-journey.tsx`: read-only list with a progress bar. Used on `app/dashboard/student/projects/[id]/page.tsx` under the stage stepper.

## Result shape
| Field | Meaning |
|---|---|
| `steps` | Each stage with state `done`, `current` or `upcoming` |
| `percent` | Whole number, completed stages before the current one over the gaps between stages (0 at idea, 100 at launched) |
| `position` | One-based `{ current, total }` |
| `previous`, `next` | Neighbouring stages, null at the ends |
| `remaining` | Stages still ahead |
| `nextEvidence` | Evidence text of the next stage, null once launched |

## Behaviour to keep
- An unknown stage throws; it is never rendered as a guess. Narrow untrusted input with `isLifecycleStage` first.
- Percent counts finished stages only, so a project at pilot reads 75%, not 100%.
- The bar is `role="progressbar"` with min, max and now; the current step has `aria-current="step"`. Motion is off under `prefers-reduced-motion`.

## Tests
`tests/unit/stage-journey.test.ts`, `tests/unit/stage-journey-component.test.tsx`, and the flow `a project page shows its lifecycle progress` in `tests/flows/projects.spec.ts`.

## Mentor view
`app/dashboard/mentor/projects/page.tsx` shows a `StageFilter` (All plus five stages, each with a count) and a `StageMeter` on every card.
- `lib/stage-summary.ts`: `countByStage` always returns all five stages (zero included) and ignores unknown rows; `filterByStage` keeps order and copies for `all`.
- Filtering runs before paging, and composes with the search box.
- Tests: `stage-summary.test.ts`, `stage-meter.test.tsx`, `stage-filter.test.tsx`, flow `mentor filters assigned projects by stage` in `tests/flows/explore.spec.ts`.

## Department pipeline view
`app/dashboard/department/pipeline/page.tsx` shows a `StageDistribution` (segmented bar plus a text list with counts and shares), the shared `StageFilter`, and a `StageMeter` under each row's stage badge.
- `stageDistribution` returns all five stages in order; shares are 0, never NaN, for an empty pipeline.
- Filter counts come from all projects, so search and the stalled toggle do not change them.
- The bar is `aria-hidden`; the list carries the same information as text.
- Tests: `stage-distribution.test.tsx`, `stage-summary.test.ts`, flow `pipeline shows stage distribution and filters by stage` in `tests/flows/admin.spec.ts`; a11y and target-size flows pass.

## Department reports view
`app/dashboard/department/reports/page.tsx` shows the `StageDistribution` bar and a `StageSnapshot` table (stage, projects, share, stalled) with a CSV export of the same rows.
- `stageSnapshot` reuses `isStalled`, so stalled counts match the pipeline page: archived projects never count, exactly 30 days is still active, and a project with no recorded activity is not stalled.
- Data comes from `useStageProjects` (sample set in demo mode, one server load otherwise), shared with the pipeline page.
- Tests: `stage-summary.test.ts`, `stage-snapshot.test.tsx`, flow `reports page shows the stage snapshot`; a11y, target-size, print and mobile flows pass.

## Department members view
`app/dashboard/department/members/page.tsx` shows `MentorLoadCard`: a mentor by stage grid (counts per stage, total, stalled) with a CSV export.
- `mentorStageLoad` (`lib/mentor-load.ts`): groups by `mentor_id` when present (same-named mentors stay apart; a mentor named "Not assigned" cannot absorb unassigned projects), else by name; busiest mentor first, then by name; archived projects are excluded from load; the "Not assigned" bucket stays visible; stalled uses the shared `isStalled` rule.
- Data comes from `useStageProjects`, as on the pipeline and reports pages.
- An empty department gets a sentence, not a header-only table.
- Tests: `mentor-load.test.ts`, `mentor-load-table.test.tsx`, flow `members page shows mentor load by stage`; a11y, target-size, mobile and 320 px reflow flows pass.
