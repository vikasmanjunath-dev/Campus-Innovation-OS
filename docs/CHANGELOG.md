# Changelog

All notable changes to Campus Innovation OS are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Student project page shows lifecycle progress: step number, completion percentage, a labelled progress bar and the evidence the next stage asks for.
- Tests: direct unit tests for utilities, the capped body reader, password actions, evidence paths, command palette search, motion tokens, the scene store, capability detection and masks, monthly trend, and the avatar, progress ring, segmented control, show-more, password input, skeleton, empty state, CSV export, stage tracker and points display.
- Student project page: a quiet-project nudge after 30 days without activity, matching the department's stalled rule.
- Department members: mentor load by stage (active projects per mentor at each stage, total, stalled) with CSV export.
- Department reports: stage snapshot table (projects, share, stalled per stage) with CSV export, plus the distribution bar.
- Department pipeline: stage distribution bar, counts on the stage filter (now labelled and keyboard-pressable) and a progress meter per row.
- Mentor projects page: stage filter with counts and a progress meter on each card.
- `lib/stage-journey.ts` derives that view from a stage (`getStageJourney`) and exports an `isLifecycleStage` guard.

## [1.0.0-rc] - 2026-11-27

### Added
- `scripts/backup.sh` also copies evidence files when the service key is set, and warns when it cannot.
- `scripts/backup-evidence.mjs` copies evidence files out of Storage, restores lost ones and can prune copies of deleted files.
- Fixed: the data export stopped silently at 1000 rows per record type.
- Fixed: reading profiles and achievements slowed badly under load (`20261207000027`).
- Fixed: refused saves show a plain message instead of database error text.
- Fixed: department reports counted no review decisions, and people could not read decisions about their own work (`20261201000026`).
- Fixed: the personal data export now includes decisions and comments about the user's work.
- Fixed: account deletion left the name and email on the sign-in record and relied on a manual ban (`20261201000025`).
- Fixed: a page whose data fails to load now shows the error screen instead of loading forever.
- Fixed: department, mentor-reassignment and collaboration saves now say when the server cannot be reached.
- `DEMO_MENTOR_TEST=true` loads five sample requests for the mentor review test; sample submission dates are now relative to today.
- Review queues show how long each submission has waited and flag those past 7 days.
- Students see which profile steps are left (bio, programme and year, skills, first project or evidence).
- Pilot metrics report submissions left undecided over 7 days, records verified without an approval, and missing evidence files.
- Survey questions, report-timing method and weekly note template for the pilot.

### Fixed
- The department CSV says which parts the reporting period limits, groups projects by stage with the student lead, and shows when each achievement was verified.
- Command palette footer and empty-result text meet contrast over the translucent panel.
- The architecture page draws its diagrams with a bundled library instead of a public CDN, and both views now render.
- Department and mentor lists show the newest work first; review queues show the longest waiting first.
- Mentor picker and student search no longer say "none" while loading.
- The publish-opportunity button waits for your projects to load.
- More failed loads now show a loading error instead of looking empty.
- The waitlist route refuses request bodies over 4 KB.
- A refused evidence request no longer returns a placeholder link outside demo mode; search text is capped at 100 characters.
- Forms and buttons recover with a message when the server cannot be reached; opportunity, file and palette controls are labelled and readable.
- Three low-contrast texts in the light theme, including white on the green Accept button.
- The unit test run exited with an error even though every test passed.

### Security
- Test tooling upgraded (Vitest 5, Vite 8, jest-dom 8); `npm audit` reports no known vulnerabilities. Tests need Node 22.12+.

### Changed
- `/api/health` for uptime monitors, `scripts/backup.sh`, and an opt-in `CSP_ENFORCE` switch.
- Department Pulse lists stage requests and achievements waiting over 7 days, with who should act; achievement hand-in times are recorded (`20261129000024`).
- Draft privacy notice at `/privacy`, linked from sign-up and settings.
- Institutions can hide public pages from signed-out visitors (`20261129000023`).
- Platform administrators can rename the institution and set allowed sign-up domains; changes are audited (`20261129000022`).
- Mentor and department lists show a page at a time.
- Owner-run `anonymise_user` carries out deletion requests (`20261128000021`); draft privacy notice.
- Optional sign-up email-domain list (`20261128000020`); report of unreferenced uploads; the department pipeline shows 50 projects at a time.
- One structured log line per server error; hosting is a single Mumbai region and installs use `npm ci`.
- Student search waits for a pause in typing and is limited to 300 an hour; the waitlist accepts 200 sign-ups an hour (`20261128000019`).
- All React Compiler lint findings are fixed and those rules are errors again.

### Changed
- Next.js 16, React 19, Zod 4, framer-motion 12, ESLint 9; `middleware.ts` renamed to `proxy.ts`.

### Added
- Account deletion requests: users ask or withdraw, department admins see them; nothing is deleted automatically (`20261128000018`).
- Notifications page; "Explore projects" for the department; public projects on public profiles; mentors see milestones; loading state.
- Platform admins can delete an empty department (`20261128000012`).
- Department mentors are notified of new achievement submissions (`20261128000011`).
- Department admins can reassign a project's mentor from the pipeline (`20261128000010`).
- Audit log CSV export (latest 5000 events).
- Departments can set the evidence required for each stage (`20261128000009`).
- Six-month trend on Department Pulse; search and status filter on the member roster.
- Withdraw a pending achievement, revise and resubmit, delete an unused draft project (`20261128000008`).
- Password reset by email; awaiting-approval notice; real names and departments in dashboard headers.
- Cancel invitation, close opportunity, leave or remove team member, withdraw stage request (`20261128000007`).
- Department choice at sign-up (`20261128000006`), `NEXT_PUBLIC_DEMO_MODE`, real-backend test.
- Collaboration loop on real data: student search, invitations, application review.
- Membership approval screen, mentor assignment for existing projects.
- Live department figures, lists and CSV; live admin roster and audit log.
- In-app notifications.
- Project archive and restore, general mentor feedback, department creation, created/updated counts (`20261128000001`).
- Stage submission, evidence upload, achievement review (migrations `20261127000000`, `…0001`) and `20261128000000`.
- Documentation set listed in `INDEX.md`; `db:consolidate` and `docs:api` scripts.

- Up to 5 evidence files per achievement; project editing and milestones; paged lists (`20261128000002`, `…0003`).
- SQL scenarios, demo journeys and a CI workflow in the repository.

- Draft projects, role changes, department renaming, "Download my data", database-written audit events (`20261128000004`).

- Report-only Content-Security-Policy, error screens, hourly submission limits, cleanup of failed uploads (`20261128000005`), live-mode action tests.

### Fixed
- Image optimizer endpoint disabled (published RCE advisories); narrow-screen sideways scrolling; unvalidated action IDs; role lookup callable from the browser; unbounded policy-report body; failed loads shown as empty lists; safe content-policy rules now enforced.
- The member roster, department reports and the audit CSV stopped silently at the 1000-row API limit.
- No project ever became "active", so public projects were never publicly visible; the first approved stage now activates it (`20261128000017`).
- Free-text length limits are now enforced by the database, not only the forms (`20261128000016`).
- Accessibility: unnamed inputs and icon buttons, missing main headings on sign-in pages, duplicate logo IDs.
- Profile links accepted `javascript:` addresses, which could run script on a public profile (`20261128000015`; existing unsafe values are cleared).
- Read access tightened: unapproved accounts could read institution-only profiles and collaboration postings; inviting someone revealed a private profile; drafts were visible beyond the team; permission helpers could be called anonymously (`20261128000014`).
- Direct database calls could create a project already at "launched", mark a stage request approved without the approval function, add anyone to a team without consent, or move an opportunity to another project (`20261128000013`).
- Deleting a department through the database API would have cascaded to its members, projects and achievements.
- The achievements page briefly showed sample records on real accounts.
- Evidence could be blocked from opening in a new tab by browser popup rules.
- Found by testing on a local Supabase: publishing an opportunity failed if the project list loaded after the form opened. Large sessions could be redirected to login.
- Live writes without a session used a placeholder user; new records were filed under the pilot department instead of the user's own.
- Team members could rewrite a project's owner; files could be added to a verified achievement.
- Security findings 1 to 8 (see `docs/SECURITY.md`).
- Live accounts no longer see or save the sample profile, projects or figures.
- Members who joined a project now see it in their list.
- Demo flows, landing scroll spacing.

### Not verified
- Anything against a hosted Supabase project.

## [0.9.0] - Milestone 8: Deployment & Pilot Readiness - 2026-11-13

### Added
- Auth callback route (`app/auth/callback/route.ts`) implementing server-side session exchange via `@supabase/ssr` for email verification and magic link authentication.
- Configured dynamic `emailRedirectTo` in `signUpAction` (`lib/auth/actions.ts`) pointing to canonical production/local callback endpoint.
- Consolidated production database migration (`supabase/production_schema_consolidated.sql`):
  - Self-contained, idempotent SQL migration defining all 14 core tables with constraints and foreign keys.
  - Row Level Security (RLS) policies for all 14 tables.
  - Private `evidence` storage bucket insertion with 10MB file limit and restricted MIME types.
  - Storage bucket RLS policies for owner uploads and authorized mentor/admin signed access.
  - Database trigger `trg_guard_project_stage` guarding `projects.current_stage` against client mutations.
  - Atomic `decide_stage_transition` PostgreSQL RPC function with points awarding (+25) and audit logging.
- Production Vercel deployment configuration (`vercel.json`) with multi-region routing (`bom1`, `iad1`), clean URLs, and institutional security headers.
- Production security headers in `next.config.js` (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).
- Department Pilot Onboarding Runbook (`docs/PILOT_ONBOARDING.md`) detailing:
  - Scope: Department of Computer Science & Engineering, Apex Institute of Technology.
  - Institutional role matrix: HOD, 2 Faculty Mentors, and Student Builder Cohort.
  - 4-week rollout timeline from Builder Profiles to Stage Transitions and Accreditation Reporting.
  - Testing checklists and evaluation rubrics for all 3 key personas.
- Setup and deployment instructions in `README.md`.

### Verified
- Full Vitest unit test suite: 69/69 passed across 9 test files.
- Playwright browser E2E test suite: 7/7 passed in Chromium headless mode.
- Strict TypeScript compile check: 0 errors.
- ESLint verification: 0 warnings, 0 errors.
- Next.js production build: successfully compiled all 20 static and server-rendered routes without errors.

## [0.8.0] - Milestone 7: Security, QA & Testing - 2026-11-13

### Added
- Comprehensive institutional security test suite (`tests/unit/security-audit.test.ts`):
  - Strict prevention of client-side role escalation attempts during registration.
  - Zero-trust multi-role validation (`userRoleSchema`) across all 4 institutional personas.
  - State machine lifecycle transition validation strictly barring non-sequential stage skipping.
  - Private storage signed URL token expiration constraints (900-second window, isolated evidence prefix).
  - Gamification points ledger integrity checks forbidding negative point increments and invalid event sources.
  - Department reporting data sanitization ensuring student authentication tokens and private credentials are excluded from CSV exports.
- Playwright End-to-End browser test suite:
  - `playwright.config.ts`: Configured headless browser testing with automated Next.js production server startup on port 3000.
  - `tests/e2e/home.spec.ts`: Landing page responsiveness and login/registration triggers.
  - `tests/e2e/student-workflows.spec.ts`: Student profile editor, public profile rendering, projects pipeline, project workspace inspection, and Open Collaboration Hub filtering.
  - `tests/e2e/mentor-department-workflows.spec.ts`: Faculty mentor dashboard, review queue inspection, HOD department analytics with interactive Recharts, and verified achievements gallery with faculty signatures.
- Exported `userRoleSchema` in `lib/validation/auth.ts` for consistent system-wide role checking.

### Verified
- Full Vitest unit & regression suite: 69/69 tests passing across 9 test files.
- Full Playwright E2E browser suite: 7/7 tests passing in Chromium headless mode.
- Strict TypeScript compile check: 0 errors.
- ESLint verification: 0 warnings, 0 errors.
- Production build: successfully compiled 19 static and server-rendered routes.

## [0.7.0] - Milestone 6: Department Pulse & Analytics - 2026-11-13

### Added
- Date range filtering schema (`lib/validation/department.ts`) supporting 4 reporting horizons (`30d`, `semester`, `academic_year`, `all`).
- Analytics engine (`lib/department/actions.ts`) calculating active projects, active student builders, approved stage promotions, and median faculty review turnaround times while strictly excluding unverified student claims.
- RFC-4180 compliant CSV export generator (`exportDepartmentPulseCSVAction`) with structured tables for stage distributions, verified student credentials, and faculty mentor workload SLA metrics.
- Interactive Recharts components:
  - `components/department/stage-distribution-chart.tsx`: BarChart rendering project counts and conversion baselines across all 5 sequential stages.
  - `components/department/achievement-category-chart.tsx`: Donut PieChart visualizing faculty-verified credentials across Hackathons, Papers, Patents, and Competitions.
  - `components/department/mentor-activity-table.tsx`: Workload table tracking faculty reviews, approval rates, and average decision times.
- Department routes:
  - `/dashboard/department`: HOD executive dashboard with live KPIs, interactive charts, date range selector, and CSV export.
  - `/dashboard/department/pipeline`: Department project directory with stage filter pills and live search.
  - `/dashboard/department/achievements`: Verified student credentials gallery.
  - `/dashboard/department/reports`: Institutional accreditation export hub.
- Unit and regression test suite (`tests/unit/department-analytics.test.ts`) bringing test count to 61/61 passing.

## [0.6.0] - Milestone 5: Mentor Workspace & Reviews - 2026-11-13

### Added
- Mentor validation schemas (`lib/validation/mentor.ts`) enforcing structured feedback guidelines (min 10 characters) and validated decisions (`approved`, `changes_requested`, `rejected`).
- Server actions (`lib/mentor/actions.ts`) executing atomic `decide_stage_transition` PostgreSQL RPC decisions with trigger guard session elevation, automatic +25 Project Points awarding upon approval, tamper-evident audit logging, and authorized private signed URLs for evidence files.
- Interactive Review Decision modal (`components/mentor/review-decision-modal.tsx`) with student evidence inspection, narrative review, and atomic action triggers.
- Dedicated Mentor Workspace routes:
  - `/dashboard/mentor`: Live dashboard with pending review turnaround KPIs and assigned team breakdown.
  - `/dashboard/mentor/queue`: Full stage promotion queue with stage filters and search.
  - `/dashboard/mentor/projects`: Assigned student projects directory.
  - `/dashboard/mentor/history`: Tamper-evident review decision audit log.
- Unit and regression test suite (`tests/unit/mentor-review.test.ts`) bringing test count to 55/55 passing.

## [0.5.0] - Additive Feature Enhancements - 2026-11-13

### Added
- Schema migration (`supabase/migrations/20261113000001_enhancements_schema.sql`) introducing `project_points`, `collaboration_invitations`, `collaboration_opportunities`, and `collaboration_applications` with strict unique constraints preventing duplicate points awards and comprehensive Row Level Security policies.
- Project Points light gamification engine (`lib/validation/points.ts`, `lib/points/actions.ts`) awarding verified points for project creation (+10), approved stage progression (+25), verified achievements (+15), and collaborator onboarding (+5).
- Project Points UI (`components/projects/points-display.tsx`) with dynamic level badges and an expandable transparent ledger history.
- Tips & Guidance engine (`lib/project/tips.ts`) and interactive UI (`components/projects/project-tips.tsx`) rendering stage-specific checklists, pitfalls, and polish recommendations across all 5 sequential stages.
- Team & Collaborators component (`components/projects/team-collaborators.tsx`, `lib/collaboration/actions.ts`) with real-time student discovery by skills/department, customized invitation dispatch, and automatic project membership registration upon acceptance.
- Open Collaboration Hub discovery board (`app/dashboard/student/collaborate/page.tsx`, `components/collaboration/opportunity-card.tsx`, `components/collaboration/publish-opportunity-modal.tsx`, `components/collaboration/apply-opportunity-modal.tsx`) with cross-department filtering by stage and skill tags.
- Unit and regression test suite (`tests/unit/enhancements.test.ts`) bringing test count to 49/49 passing.

## [0.4.0] - Milestone 4: Idea-to-Impact Tracker - 2026-11-13

### Added
- Schema migration (`supabase/migrations/20261113000000_project_enhancements.sql`) adding `expected_outcome` to `projects`, `progress_description` to `stage_requests`, and the PostgreSQL trigger `trg_guard_project_stage` strictly preventing direct client updates to `projects.current_stage`.
- Sequential 5-stage lifecycle state machine (`lib/validation/project.ts`) enforcing `Idea` → `Prototype` → `Validation` → `Pilot` → `Launched` and rejecting illegal non-sequential stage skips.
- Server actions (`lib/project/actions.ts`) for project initialization with lead membership assignment, evidence-backed stage transition requests, and workspace detail querying.
- Visual stage progress tracker (`components/projects/stage-progress-tracker.tsx`) with active stage badge, pending review state, and step definitions.
- Stage transition request modal (`components/projects/stage-transition-modal.tsx`) with required evidence guidelines and file upload checks.
- Project creation modal (`components/projects/create-project-modal.tsx`) with problem statement, architecture solution, expected outcome, and tech tags.
- Immutable stage history timeline (`components/projects/project-history-timeline.tsx`).
- Dedicated project workspace page at `/dashboard/student/projects/[id]`.
- Student projects pipeline listing page at `/dashboard/student/projects`.
- Unit and security tests (`tests/unit/project-tracker.test.ts`).

## [0.3.0] - Milestone 3: Campus Builders Profile - 2026-11-12

### Added
- Schema migration (`supabase/migrations/20261112000000_profile_links_and_evidence.sql`) for external profile links and private `evidence` storage bucket.
- Profile and achievement validation schemas (`lib/validation/profile.ts`).
- Server actions (`lib/profile/actions.ts`).
- Interactive profile editor (`components/profiles/profile-editor.tsx`).
- Evidence-backed achievement modal (`components/profiles/achievement-modal.tsx`).
- Achievement card component (`components/profiles/achievement-card.tsx`).
- Dynamic server-rendered public profile (`app/u/[slug]/page.tsx`).
- Unit and security test suite (`tests/unit/profile-achievements.test.ts`).

## [0.2.0] - Milestone 2: Database, Authentication & Authorization - 2026-11-11

### Added
- PostgreSQL schema migration (`supabase/migrations/20261111000000_core_schema.sql`).
- Row Level Security policies (`supabase/migrations/20261111000001_rls_policies.sql`).
- Transactional PostgreSQL functions (`supabase/migrations/20261111000002_stage_transition_rpc.sql`).
- Database seed configuration (`supabase/seed.sql`).
- Server-side authentication actions in `lib/auth/actions.ts`.
- Route guard and session refresh in `middleware.ts`.
- Institutional authentication interfaces: `/login`, `/signup`, and `/verify-email`.

## [0.1.0] - Milestone 1: Project Foundation & Design System - 2026-11-11

### Added
- Next.js App Router scaffolding with TypeScript strict configuration.
- Tailwind CSS configuration with institutional brand tokens, color palette, and stage badges.
- Core UI component library.
- Responsive institutional application shell.

### 2026-12-26: action and form fixes
- Achievement and milestone dates must be real dates; achievement dates cannot be in the future (India time).
- Required text is trimmed, so blank titles and descriptions are refused.
- Demo mode refuses to accept answered or cancelled invitations, duplicate or closed-opportunity applications, unknown ids and stage requests on archived projects.
- Sign-in routes by an approved membership even when a newer request is pending.
- Milestones show load and save failures; department and milestone forms cannot be double submitted; dialog errors are announced to screen readers.
- Evidence link failures no longer show raw storage errors.

### 2026-12-27: service routes and public profile
- The health check asks the database once even when calls arrive together.
- CSP violation logs drop URL fragments as well as query strings.
- Demo public profiles list only the public project fields.
- Added tests for the sign-in link callback and public profile visibility.
