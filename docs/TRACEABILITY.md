# TRACEABILITY: requirement to code to test

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: tester, reviewer | Classification: internal
Current as of: 1cd6c9a, 2026-12-20

Question answered: for each requirement group, where is the code, what tests it, and what is unproven?
Requirements are defined in [PRD.md](../PRD.md) (section 6); build state in [REQUIREMENTS_STATUS](REQUIREMENTS_STATUS.md).
Evidence level: READ. I matched code folders and test names by reading file lists on 2026-12-20. No test names an AUTH-/PROJ- ID, so per-ID coverage is **NOT MEASURED** by tooling. A title-based mapping follows the group table.

## Objective to proof
| Group | Requirements | Code (READ) | Tests (READ, by name) | Unproven |
| --- | --- | --- | --- | --- |
| Auth and roles | AUTH-01 to 06 | `app/(auth)`, `app/auth`, `proxy.ts` | `tests/unit/auth-authorization.test.ts`, `safe-redirect.test.ts`, `tests/sql/access.sql` | AUTH-02 needs the hosted email setting |
| Profiles | PROF-01 to 06 | `app/u/[slug]`, `app/dashboard/student/settings` | `profile-achievements.test.ts`, `profile-link.test.tsx`, `tests/flows/privacy.spec.ts` | none found |
| Achievements | ACH-01 to 05 | `app/dashboard/student/achievements`, `app/dashboard/department/achievements` | `profile-achievements.test.ts`, `tests/flows/ach.spec.ts`, `evidence-link.test.ts` | none found |
| Projects | PROJ-01 to 09 | `app/dashboard/student/projects` | `project-tracker.test.ts`, `lifecycle-live.test.ts`, `tests/flows/lifecycle.spec.ts`, `projects.spec.ts` | none found |
| Mentor | MENT-01 to 05 | `app/dashboard/mentor` | `mentor-review.test.ts`, `mentor-history-live.test.ts`, `tests/e2e/mentor-department-workflows.spec.ts` | the weekly-review assumption A-004 is untested with real mentors |
| Dashboards | DASH-01 to 07 | `app/dashboard/department` | `department-analytics.test.ts`, `export-stale.test.ts`, `tests/flows/exports.spec.ts`, `tests/sql/metrics.sql` | large-data speed check blocked (see TRACKER) |
| Notifications | NOTIF-01 to 04 | `app/dashboard/notifications`, ADR-0004 | `tests/sql/platform.sql`, `waiting-badge.test.tsx` | NOTIF-04 not built |
| Admin | ADMIN-01 to 04 | `app/dashboard/admin`, `lib/admin` | `institution.test.ts`, `tests/flows/admin.spec.ts`, `tests/flows/institution.spec.ts` | ADMIN-01 partial (no adding institutions) |

## Per requirement (by test title, not by reading assertions)
`u:` = `tests/unit/`, `f:` = `tests/flows/`. A match means a test title names the behaviour. It does not prove the requirement is fully asserted.

| ID | Tests | Coverage |
| --- | --- | --- |
| AUTH-01 | u:auth-authorization; f:demo B9 | Test title matches |
| AUTH-02 | live/confirm.spec (confirm email, then sign in) | Live suite only (not run) |
| AUTH-03 | u:live-actions (no records without approved membership); u:platform (approves a membership) | Test title matches |
| AUTH-04 | u:auth-authorization (no self-assigned roles); u:security-audit (four roles) | Test title matches |
| AUTH-05 | u:auth-authorization (cross-user, mentor, department isolation); sql/access.sql | Test title matches |
| AUTH-06 | u:platform (approve membership, duplicate invitation); f:platform | Test title matches |
| PROF-01 | u:profile-achievements (profile inputs); u:live-actions (loads own profile) | Test title matches |
| PROF-02 | u:profile-achievements; u:input-caps (skills, interests) | Test title matches |
| PROF-03 | f:demo B9; f:projects | Test title matches |
| PROF-04 | u:profile-achievements (private and institution-only); f:institution | Test title matches |
| PROF-05 | u:department-analytics (verified vs unverified) | Partly: title covers some of it |
| PROF-06 | f:exports (public link); u:profile-achievements | Test title matches |
| ACH-01 | u:profile-achievements; u:india-day; f:ach | Test title matches |
| ACH-02 | f:ach; f:undo (withdraw, resubmit) | Partly: title covers some of it |
| ACH-03 | u:mentor-review (schema, feedback length); f:ach | Test title matches |
| ACH-04 | `tests/sql/platform.sql` inserts and reads review rows | Partly: title covers some of it |
| ACH-05 | f:projects (two files); u:file-drop | Test title matches |
| PROJ-01 | u:project-tracker; u:live-actions | Test title matches |
| PROJ-02 | f:admin (draft, submit) | Test title matches |
| PROJ-03 | u:project-tracker; u:security-audit (order) | Test title matches |
| PROJ-04 | u:project-tracker (evidence required); f:keyboard | Test title matches |
| PROJ-05 | u:project-tracker; u:mentor-review; f:demo | Test title matches |
| PROJ-06 | u:project-tracker (appends history) | Test title matches |
| PROJ-07 | f:lifecycle (feedback reaches workspace) | Test title matches |
| PROJ-08 | f:projects (milestone); f:explore (mentor read-only) | Test title matches |
| PROJ-09 | f:lifecycle (archive and restore) | Test title matches |
| MENT-01 | u:mentor-history-live; u:auth-authorization (assignment) | Partly: title covers some of it |
| MENT-02 | u:overdue; u:waiting-badge | Partly: title covers some of it |
| MENT-03 | u:mentor-review (signed URL); u:evidence-link | Test title matches |
| MENT-04 | u:mentor-review; f:demo | Test title matches |
| MENT-05 | f:lifecycle (feedback) | Partly: title covers some of it |
| DASH-01 | u:department-analytics (5-stage distribution); sql/metrics.sql | Test title matches |
| DASH-02 | u:department-analytics; u:platform (drafts excluded) | Test title matches |
| DASH-03 | u:department-analytics (date range) | Test title matches |
| DASH-04 | u:platform (six-month buckets) | Partly: title covers some of it |
| DASH-05 | u:department-analytics (workloads, adherence) | Partly: title covers some of it |
| DASH-06 | u:department-analytics (CSV); u:export-stale; f:exports | Test title matches |
| DASH-07 | f:admin (monthly trend) | Partly: title covers some of it |
| NOTIF-01 | no assertion found for a decision notifying the student | Gap |
| NOTIF-02 | `tests/sql/platform.sql` counts an achievement-to-verify notice; none found for stage requests | Partly: title covers some of it |
| NOTIF-03 | f:explore (read all); f:platform (open and clear) | Test title matches |
| NOTIF-04 | not built | Gap |
| ADMIN-01 | u:institution; f:admin, f:institution | Partly: title covers some of it |
| ADMIN-02 | f:admin (change role) | Test title matches |
| ADMIN-03 | f:platform (audit log) | Test title matches |
| ADMIN-04 | f:admin (evidence requirement); f:institution | Test title matches |

Totals of 46: Test title matches 32, Partly: title covers some of it 11, Live suite only (not run) 1, Gap 2.

## Orphans
- Requirements without a test that names them: all 8 groups (mapped by title only).
- Code without a requirement: `app/architecture`, `app/terms`, `app/privacy`, landing pages, `app/og`. Terms and privacy trace to TRACKER T-132 and T-045 to T-047 [UNKNOWN: is there a PRD requirement for legal pages? -> owner].

## Risk register
Defined in [blueprint.md](../blueprint.md) (R-001 onward). Not copied here.

## Next step
Add the requirement ID to each test title, then have a script count IDs with no test. Owner: builder.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Created (group level) |
