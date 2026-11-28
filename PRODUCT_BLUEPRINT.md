# Campus Innovation OS --- Product Blueprint

> Original plan. For what is built see [docs/REQUIREMENTS_STATUS.md](docs/REQUIREMENTS_STATUS.md).

## 1. Product overview

Campus Innovation OS connects student portfolios, evidence-backed
project progression, faculty mentoring, and department-level reporting.

**Product promise:** Help students turn ideas into verified outcomes,
and help institutions understand and showcase innovation happening
across campus.

This is not another LMS, attendance system, ERP, or generic student
social network. It is a focused system of record for student innovation.

## 2. Problem statement

-   Portfolios and project evidence are scattered across services.
-   Faculty lack a consistent achievement-verification process.
-   Projects frequently stall after the prototype stage.
-   Mentors lack a shared review queue and project-stage workflow.
-   HODs and innovation cells manually collect reports.
-   Institutional activity metrics may be inconsistent or unverified.

## 3. Users and jobs to be done

**Students:** maintain a credible portfolio, submit project progress,
receive feedback, and control visibility.

**Faculty mentors:** review assigned projects, assess evidence, provide
actionable feedback, and identify projects needing support.

**HOD / department administrator:** understand project activity by stage
and period, see verified achievements, and export reports.

**Platform administrator:** manage institutions, departments, users,
roles, and platform configuration.

**Recruiters (later phase):** discover only portfolios students
deliberately make public. Recruiter functionality is not in MVP.

## 4. Product pillars

### A. Campus Builders Profile

A structured profile containing academic affiliation, bio, skills,
interests, external links, projects, achievements, evidence,
verification status, and visibility controls.

Start with user-submitted links. Do not depend on scraping or assume
third-party APIs expose all information.

### B. Idea-to-Impact Tracker

Projects move through:

1.  **Idea** --- problem, target users, proposed solution.
2.  **Prototype** --- demonstrable initial implementation.
3.  **Validation** --- feedback or testing with intended users.
4.  **Pilot** --- deployment or trial in a real environment.
5.  **Launched** --- released, adopted, or operationally handed over.

A stage transition is a request, not an automatic promotion. Students
submit evidence; an authorized mentor approves, requests changes, or
rejects with a reason.

### C. Department Pulse

A department dashboard shows projects by stage, projects created or
advanced in a selected period, verified achievements, review queue,
mentor turnaround, stage progression, and CSV reports.

Do not use raw activity counts to rank student quality.

## 5. Core workflows

### Student onboarding

1.  Sign up and verify email.
2.  Join or get assigned to an institution and department.
3.  Complete profile.
4.  Choose visibility.
5.  Add project links and evidence.

### Project creation

1.  Create project with problem, solution, team, technology, mentor, and
    expected outcome.
2.  Save as draft or submit.
3.  Project appears in the assigned mentor's queue.

### Stage transition

1.  Student requests next stage and supplies evidence.
2.  Mentor reviews.
3.  Mentor approves, requests changes, or rejects.
4.  System records actor, timestamp, previous/new stage, evidence
    reference, and decision.
5.  Dashboard updates from approved state.

### Achievement verification

1.  Student submits achievement and evidence.
2.  Authorized reviewer checks it.
3.  Reviewer verifies, requests correction, or declines.
4.  Status and review history are recorded.
5.  Public display occurs only if the student opted into suitable
    visibility.

### Department reporting

1.  Administrator selects date range.
2.  System computes permitted department metrics.
3.  Dashboard shows definitions and last-updated time.
4.  Administrator exports CSV.

## 6. Information architecture

**Student:** Overview, My Profile, My Projects, Achievements, Review
Feedback, Settings & Visibility.

**Mentor:** Overview, Assigned Projects, Review Queue, Submissions,
Review History.

**Department:** Department Overview, Project Pipeline, Verified
Achievements, Mentor Activity, Reports, Department Settings.

**Platform admin:** Institutions, Departments, Users & Roles, Audit
Events, Configuration.

## 7. High-level architecture

``` mermaid
flowchart TB
    S[Student Web App] --> WEB[Next.js Application]
    M[Faculty / Mentor App] --> WEB
    H[HOD / Admin Dashboard] --> WEB
    WEB --> AUTH[Supabase Auth]
    WEB --> API[Server Actions / Route Handlers]
    API --> DB[(PostgreSQL)]
    API --> STORAGE[Private Supabase Storage]
    DB --> RLS[Row Level Security]
    DB --> AGG[Department Aggregate Queries]
    AGG --> DASH[Department Pulse]
    API --> AUDIT[Audit Events]
```

Principles: - Enforce authorization close to the data. - Use relational
constraints for ownership, membership, and stage history. - Keep
evidence storage private by default. - Use signed, time-limited file
URLs after authorization. - Derive analytics from verified source
records. - Keep important state changes auditable.

## 8. Conceptual data model

  Entity                  Purpose
  ----------------------- -------------------------------------------
  institutions            College / institution
  departments             Academic department
  profiles                User-facing profile
  memberships             User's role within institution/department
  projects                Student project record
  project_members         Team membership
  stage_requests          Evidence-backed transition requests
  project_stage_history   Approved stage changes
  achievements            Student-submitted accomplishments
  evidence_files          Evidence metadata and storage path
  reviews                 Mentor decisions and feedback
  comments                Project discussion
  audit_events            Important security/business events

## 9. Verification model

Statuses: `draft`, `submitted`, `under_review`, `verified`,
`changes_requested`, `rejected`.

A verification means an authorized reviewer checked evidence against a
defined criterion. It does not guarantee project quality, originality,
commercial success, or institutional endorsement.

Record reviewer, decision, timestamp, feedback, and evidence version.

## 10. Privacy and governance

-   Private-by-default student profiles.
-   Explicit opt-in for public profile and achievement display.
-   Separate consent for project details where needed.
-   No public student rankings in MVP.
-   Restrict mentors to assigned or explicitly authorized projects.
-   HOD dashboard uses aggregates by default.
-   Avoid collecting unrelated sensitive information.
-   Define retention and deletion rules with the institution.
-   Audit privileged access and verification actions.

## 11. Rollout

**Phase 0 --- Discovery:** interview students, mentors, HOD/innovation
cell, and IT/security; choose one department and faculty sponsor.

**Phase 1 --- MVP:** profiles, project lifecycle, evidence review,
department dashboard.

**Phase 2 --- Pilot:** onboard a small cohort (e.g. 10--20 students and
2--3 mentors); measure adoption, review time, progression, and trust.

**Phase 3 --- Department rollout:** improve onboarding, reporting, and
review cadence.

**Phase 4 --- Institution expansion:** add departments and
institution-level analytics.

**Phase 5 --- Ecosystem features:** consider recruiter discovery, alumni
mentoring, incubator pipeline, and cross-college collaboration only
after core adoption.

## 12. Risks

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Low student adoption                Make profiles useful and setup
                                      short

  Mentors do not review               Secure sponsor and review cadence
                                      before pilot

  Vanity metrics                      Publish definitions; separate
                                      self-reported and verified data

  Privacy concerns                    Consent, least privilege, audit
                                      logs

  Scope creep                         Defer social feed and recruiter
                                      marketplace

  API changes                         Begin with manual links and
                                      evidence uploads

  Slow procurement                    Start with a faculty-sponsored
                                      department pilot
  -----------------------------------------------------------------------

## 13. Success definition

The product works when real students maintain profiles, real mentors
review evidence, and department leaders use the resulting information
for an actual report or decision. A dashboard populated only with seeded
data is a demo, not proof of adoption.
