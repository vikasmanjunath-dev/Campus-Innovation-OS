# Architecture

## Parts

```mermaid
flowchart LR
  V[Visitor] -->|"/ and /for/*"| L[Static 3D landing\nlanding/ → public/landing]
  U[Student, mentor, HOD, admin] --> N[Next.js 16 App Router]
  L -->|waitlist| N
  N -->|server actions, user session| P[(Postgres + row security)]
  N --> S[(Private evidence bucket)]
  N --> A[Supabase Auth]
```

| Path | Responsibility |
|---|---|
| `app/` | Pages and route handlers |
| `components/` | UI by area |
| `lib/<area>/actions.ts` | Server actions: validate input, call the database, revalidate |
| `lib/validation/` | Zod schemas shared by client and server |
| `lib/department/metrics.ts` | Pure reporting logic and CSV |
| `lib/stage-journey.ts`, `lib/stage-summary.ts`, `lib/mentor-load.ts` | Pure lifecycle views: a project's journey, counts, distribution, stalled snapshot and mentor load (see docs/STAGE_JOURNEY.md) |
| `lib/inactivity-nudge.ts` | Pure quiet-project rule shared with the department's stalled flag (see docs/INACTIVITY_NUDGE.md) |
| `components/department/use-stage-projects.ts` | Loads the department's projects (sample set in demo mode) for the pipeline, reports and members pages |
| `lib/demo/`, `lib/admin/store.ts` | In-memory data for demo mode |
| `supabase/migrations/` | Schema, row security, functions, triggers |
| `landing/` | Vite + three.js source of the front page |

## Two modes
`isDemoMode` (`lib/site.ts`) is true when the Supabase URL is unset, local or a placeholder (`NEXT_PUBLIC_DEMO_MODE` overrides). Demo mode uses in-memory sample data that resets on restart. Live mode never falls back to sample data or placeholder links in the collaboration, reporting, admin, profile and evidence paths. `instrumentation.ts` logs server errors.

## Where permissions are enforced
In the database. Pages are not role-gated by the proxy; `proxy.ts` only refreshes the session. Opening another role's page shows an empty view because row security and functions return nothing. See [SECURITY.md](SECURITY.md).

## Main flows

```mermaid
sequenceDiagram
  participant S as Student
  participant DB as Database
  participant M as Mentor
  S->>DB: submit_stage_request (evidence already uploaded)
  DB-->>M: notification
  M->>DB: decide_stage_transition
  DB->>DB: stage, history, review, points, audit
  DB-->>S: notification
```

- Achievement: submit → `decide_achievement` → verified, changes requested or rejected.
- Invitation: `search_students` → insert invitation → `respond_invitation` adds the member.
- Opportunity: publish → apply → `respond_application` adds the member and closes a full opportunity.
- Feedback and archive: `project_feedback` rows from advisers; `status = archived` guarded by trigger.
- Milestones: team-managed `project_milestones`, read by advisers.
- Audit: written only by triggers and decision functions. Drafts are excluded from department reports.
- Membership: sign-up creates it (students active, mentors pending) → `decide_membership`.
