# Campus Innovation OS --- Technology Stack & Engineering Blueprint

> Original plan. For what is built see [docs/TRD.md](docs/TRD.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 1. Recommended stack

  -----------------------------------------------------------------------
  Layer                   Technology              Rationale
  ----------------------- ----------------------- -----------------------
  Language                TypeScript              Shared types across UI
                                                  and server

  Frontend                Next.js App Router      Routing, server
                                                  rendering, route
                                                  handlers

  Styling                 Tailwind CSS            Responsive styling

  Components              shadcn/ui               Accessible, composable
                                                  UI

  Backend platform        Supabase                PostgreSQL, auth,
                                                  storage, realtime

  Database                PostgreSQL              Relational integrity
                                                  and reporting

  Authentication          Supabase Auth           Managed identity and
                                                  sessions

  Authorization           PostgreSQL RLS + server Enforce access near
                          checks                  data

  File storage            Supabase Storage        Private evidence files

  Charts                  Recharts                Department analytics

  Validation              Zod                     Runtime input
                                                  validation

  Forms                   React Hook Form         Form state and
                                                  validation

  Testing                 Vitest + Playwright     Unit and end-to-end
                                                  tests

  Deployment              Vercel + Supabase       Low-ops pilot
  -----------------------------------------------------------------------

Reassess hosting, data residency, procurement, and security before
production adoption.

## 2. Architecture

``` mermaid
flowchart LR
    B[Browser] --> N[Next.js UI]
    N --> SV[Server Actions / Route Handlers]
    SV --> AU[Supabase Auth]
    SV --> PG[(PostgreSQL)]
    SV --> FS[Private Supabase Storage]
    PG --> RLS[Row Level Security]
    PG --> Q[Aggregate Queries / Views]
    Q --> DP[Department Pulse]
    SV --> AL[Audit Events]
```

Request flow: 1. User authenticates through Supabase Auth. 2. Frontend
uses the authenticated session. 3. Server validates inputs with Zod. 4.
Server checks membership and role. 5. RLS independently enforces
row-level access. 6. File access is authorized before generating a
signed URL. 7. Important mutations create audit events. 8. Dashboard
queries return only permitted aggregates.

Frontend route guards are not security controls.

## 3. Suggested repository structure

``` text
campus-innovation-os/
├── app/
│   ├── (auth)/
│   ├── (student)/
│   ├── (mentor)/
│   ├── (department)/
│   └── api/
├── components/
│   ├── ui/
│   ├── profiles/
│   ├── projects/
│   ├── reviews/
│   └── analytics/
├── lib/
│   ├── supabase/
│   ├── auth/
│   ├── permissions/
│   ├── validation/
│   └── analytics/
├── types/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
├── .env.example
└── README.md
```

## 4. Database design

Use UUID primary keys, foreign keys, timestamps, constraints, and
explicit status values.

### institutions

`id`, `name`, `slug`, `created_at`

### departments

`id`, `institution_id`, `name`, `code`, `created_at`

### profiles

`id` (auth user reference), `display_name`, `bio`, `programme`,
`study_year`, `skills`, `interests`, `visibility`, `created_at`,
`updated_at`

### memberships

`id`, `user_id`, `institution_id`, `department_id`, `role`, `status`,
`created_at`

### projects

`id`, `institution_id`, `department_id`, `created_by`, `mentor_id`,
`title`, `problem_statement`, `solution_description`,
`technology_stack`, `current_stage`, `visibility`, `status`,
`created_at`, `updated_at`

### project_members

`project_id`, `user_id`, `contribution_summary`, `membership_role`,
`created_at`

### stage_requests

`id`, `project_id`, `requested_by`, `from_stage`, `to_stage`, `status`,
`student_notes`, `reviewer_id`, `reviewer_feedback`, `reviewed_at`,
`created_at`

### project_stage_history

`id`, `project_id`, `stage_request_id`, `from_stage`, `to_stage`,
`approved_by`, `evidence_summary`, `created_at`

### achievements

`id`, `user_id`, `institution_id`, `department_id`, `title`,
`achievement_type`, `description`, `achieved_on`, `verification_status`,
`visibility`, `created_at`

### evidence_files

`id`, `owner_user_id`, `project_id`, `achievement_id`, `storage_path`,
`file_name`, `mime_type`, `file_size`, `created_at`

### reviews

`id`, `reviewer_id`, `target_type`, `target_id`, `decision`, `feedback`,
`created_at`

### audit_events

`id`, `actor_user_id`, `action`, `target_type`, `target_id`, `metadata`,
`created_at`

Use appropriate constraints and indexes. Consider separate review tables
if polymorphic references make referential integrity difficult.

## 5. Authorization model

  -----------------------------------------------------------------------------
  Action         Student (own)  Assigned       Department admin Platform admin
                                mentor                          
  -------------- -------------- -------------- ---------------- ---------------
  Edit own       Yes            No             No               Support-only,
  profile                                                       audited

  View public    Yes            Yes            Yes              Yes
  profile                                                       

  View private   Own only       Authorized     Limited by       Support-only
  profile                       scope          policy           

  Create project Yes            No             No               No

  Edit own       Yes            No             No               Support-only
  project                                                       

  Review         No             Yes            Only if          No routine
  assigned                                     explicitly       review
  project                                      authorized       

  View           No             No             Yes              Yes
  department                                                    
  aggregates                                                    

  Manage         No             No             Policy-defined   Yes
  memberships                                                   
  -----------------------------------------------------------------------------

-   Enable RLS on every table exposed through Supabase APIs.
-   Never trust a role supplied by the browser.
-   Avoid broad "all authenticated users can read" policies.
-   Test users from different departments and roles.
-   Use server-side checks for workflow transitions.
-   Keep privileged service keys server-only.

## 6. Workflow implementation

### Project stage transition

1.  Confirm requester is an authorized project member.
2.  Validate the transition.
3.  Confirm required evidence exists.
4.  Insert stage request.
5.  Notify mentor.
6.  On review, confirm reviewer authorization and request status.
7.  In a transaction, record decision and, if approved, update project
    stage and append history.
8.  Create audit event.

Use a database function/RPC or transactional server operation so project
state and history cannot diverge.

### Evidence uploads

-   Private bucket by default.
-   Restrict allowed MIME types and file size.
-   Use non-guessable storage paths.
-   Check ownership and project membership.
-   Generate short-lived signed URLs.
-   Do not trust client-supplied MIME type alone.
-   Consider malware scanning before production.

### Analytics

-   Define metrics centrally.
-   Filter by institution, department, and date range.
-   Separate self-reported from verified data.
-   Use database views or server queries.
-   Avoid narrow aggregate filters that could reveal individual records.

## 7. Environment variables

Create `.env.example`:

``` env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Use the current Supabase SDK conventions. The service role key must
never enter browser code. Prefer the authenticated user's RLS-scoped
client for normal requests.

## 8. Development sequence

1.  Install Node.js LTS and Git.
2.  Create Next.js TypeScript application.
3.  Add Tailwind CSS and shadcn/ui.
4.  Create Supabase project.
5.  Configure local environment.
6.  Create migrations for core tables.
7.  Add and test RLS policies before sensitive screens.
8.  Implement authentication and onboarding.
9.  Implement profile and project workflows.
10. Implement transactional mentor review.
11. Implement aggregate dashboard queries.
12. Add tests and deploy private pilot.

## 9. Testing strategy

**Unit:** validation schemas, stage transition rules, metric
definitions, permission helpers.

**Integration:** student creates own project; cannot edit another's;
mentor reviews assigned project only; approved transition updates stage
and history atomically; department admin sees only permitted aggregates;
private evidence cannot be fetched by unauthorized users.

**End-to-end:** student signup → profile → project submission; mentor
review → request changes/approve; student resubmits; department admin
dashboard → CSV export.

## 10. Deployment checklist

-   [ ] Production environment variables configured securely.
-   [ ] Service role key is not exposed in browser bundle.
-   [ ] RLS enabled and tested on every exposed table.
-   [ ] Storage buckets private and policies tested.
-   [ ] Migrations applied and backups configured.
-   [ ] Demo data separated from real pilot data.
-   [ ] Error monitoring enabled.
-   [ ] Rate limits and upload restrictions configured.
-   [ ] Privacy and consent wording reviewed with institution.
-   [ ] Faculty sponsor and pilot users onboarded.
