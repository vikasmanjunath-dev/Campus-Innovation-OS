# Product Requirements Document --- Campus Innovation OS

> Build status per requirement: [docs/REQUIREMENTS_STATUS.md](docs/REQUIREMENTS_STATUS.md).

## 1. Document information

  Field                Value
  -------------------- ----------------------------
  Product              Campus Innovation OS
  Release              MVP v0.1
  Status               Proposed
  Initial deployment   One-department pilot
  Platform             Responsive web application

## 2. Objective

Deliver one platform where students present their work, move projects
through evidence-backed stages, receive faculty mentorship, and enable
department leaders to understand verified innovation activity.

## 3. Goals

1.  Give students a reusable, consent-controlled portfolio.
2.  Establish a consistent project lifecycle and mentor review workflow.
3.  Make verification traceable.
4.  Reduce manual department reporting.
5.  Provide accurate aggregate analytics without exposing private
    student data.

## 4. Non-goals

-   Replacing ERP, LMS, attendance, or placement systems.
-   Public social network, likes, followers, or student rankings.
-   Automated student ranking or dropout prediction.
-   Recruiter marketplace.
-   Cross-college leaderboards.
-   Automatic scraping of third-party profiles.
-   AI approval or certification of achievements.
-   Automatic NAAC/NIRF compliance claims.

## 5. Personas

**Student:** wants to document skills, projects, achievements, and
progress with control over visibility.

**Faculty mentor:** needs a manageable queue of assigned reviews and
actionable feedback tools.

**HOD / department administrator:** needs trustworthy innovation
summaries and exportable reports.

**Platform administrator:** configures institutions, departments, roles,
and access.

## 6. Functional requirements

Priority: P0 = MVP required; P1 = desirable; P2 = later.

### 6.1 Authentication and authorization

-   **AUTH-01 (P0):** Secure sign-up and sign-in.
-   **AUTH-02 (P0):** Email verification.
-   **AUTH-03 (P0):** Institution and department membership.
-   **AUTH-04 (P0):** Roles: student, mentor, department administrator,
    platform administrator.
-   **AUTH-05 (P0):** Server-side and database permission checks.
-   **AUTH-06 (P1):** Department invitation or approval workflow.

Acceptance: unauthenticated users cannot access protected pages;
students cannot edit other students' records; mentors cannot review
outside their authorized scope; department admins cannot inspect other
departments' private records without explicit permission.

### 6.2 Student profiles

-   **PROF-01 (P0):** Create and edit own profile.
-   **PROF-02 (P0):** Support bio, skills, interests, programme/year,
    and external links.
-   **PROF-03 (P0):** Add projects and achievements.
-   **PROF-04 (P0):** Visibility options: private, institution-only,
    public where institution policy allows.
-   **PROF-05 (P0):** Display evidence verification status.
-   **PROF-06 (P1):** Shareable public profile URL.

Acceptance: private by default; only selected fields appear publicly;
unverified claims are labelled unverified.

### 6.3 Achievements and evidence

-   **ACH-01 (P0):** Submit title, type, date, description, and
    evidence.
-   **ACH-02 (P0):** States: submitted, under review, verified, changes
    requested, rejected.
-   **ACH-03 (P0):** Authorized reviewer can decide with a reason.
-   **ACH-04 (P0):** Record reviewer and timestamp.
-   **ACH-05 (P1):** Multiple evidence items per achievement.

Acceptance: submitter cannot verify own achievement; reviewer feedback
is visible to the student.

### 6.4 Projects and lifecycle

-   **PROJ-01 (P0):** Create project with title, problem, solution,
    team, technology, department, and mentor.
-   **PROJ-02 (P0):** Draft and submitted states.
-   **PROJ-03 (P0):** Stages: Idea, Prototype, Validation, Pilot,
    Launched.
-   **PROJ-04 (P0):** Request stage transition with evidence.
-   **PROJ-05 (P0):** Mentor can approve, request changes, or reject.
-   **PROJ-06 (P0):** Record every approved transition in history.
-   **PROJ-07 (P0):** Authorized team members can view mentor feedback.
-   **PROJ-08 (P1):** Milestones and contribution notes.
-   **PROJ-09 (P1):** Archive projects without deleting audit history.

Acceptance: project stage cannot be changed by directly editing a field;
rejected or change-requested transitions do not update the approved
current stage; evidence and reviewer decision remain linked.

### 6.5 Mentor workspace

-   **MENT-01 (P0):** View assigned projects.
-   **MENT-02 (P0):** Filter pending reviews.
-   **MENT-03 (P0):** Inspect evidence and project history.
-   **MENT-04 (P0):** Approve, request changes, or reject with feedback.
-   **MENT-05 (P1):** Add general project feedback.

Acceptance: review queue is limited to authorized scope; decisions
update workflow and create audit events; student receives an in-app
notification.

### 6.6 Department Pulse

-   **DASH-01 (P0):** Projects by lifecycle stage.
-   **DASH-02 (P0):** Distinguish self-reported, submitted, and verified
    achievements.
-   **DASH-03 (P0):** Filter by reporting date range.
-   **DASH-04 (P0):** Show projects created, updated, and advanced
    during period.
-   **DASH-05 (P0):** Show pending reviews and median review turnaround
    when enough data exists.
-   **DASH-06 (P0):** Export permitted aggregate data as CSV.
-   **DASH-07 (P1):** Trend charts and stage funnel.

Acceptance: metrics match source records; every metric has a definition
and period; unauthorized individual-level data is not exposed; empty
data is shown honestly.

### 6.7 Notifications

-   **NOTIF-01 (P0):** Notify student when mentor decision is made.
-   **NOTIF-02 (P0):** Notify mentor when assigned project requests
    review.
-   **NOTIF-03 (P1):** In-app inbox with read/unread state.
-   **NOTIF-04 (P2):** Email notifications.

### 6.8 Administration and audit

-   **ADMIN-01 (P0):** Manage institution and department records.
-   **ADMIN-02 (P0):** Assign roles and memberships.
-   **ADMIN-03 (P0):** Record important events in audit log.
-   **ADMIN-04 (P1):** Configure visibility and stage policies.

## 7. Business rules

1.  Profiles are private by default.
2.  Students edit only their own records, subject to project rules.
3.  Mentors review only assigned or explicitly authorized projects.
4.  Only authorized reviewers verify achievements and approve
    transitions.
5.  Project stage changes only after approved transition.
6.  Verification means evidence was reviewed against a criterion; it is
    not a guarantee of success.
7.  Analytics use consistent definitions and respect permissions.
8.  Public pages never expose private contact details, evidence, or
    internal comments.
9.  Important decisions are auditable.
10. Demo data is labelled and excluded from real institutional reports.

## 8. Non-functional requirements

**Security:** Supabase Auth, RLS on exposed tables, server-side
validation, private storage, signed URLs, rate limits, upload
restrictions, secure secrets, and audit logs.

**Privacy:** collect only necessary data; provide consent and visibility
controls; define retention/deletion rules with the institution; avoid
unrelated sensitive data.

**Performance:** paginate lists; index institution, department, owner,
status, stage, and timestamps; avoid loading all records/evidence at
once.

**Reliability:** database migrations, error logging, backups, recovery
process, and authorization tests in CI.

**Accessibility:** responsive layouts, keyboard-accessible forms, clear
errors, and status indicators that do not rely on color alone.

## 9. MVP screens

1.  Sign up / sign in
2.  Student onboarding
3.  Student profile editor and view
4.  My projects
5.  Create/edit project
6.  Project detail and stage history
7.  Submit stage evidence
8.  Mentor dashboard and review queue
9.  Review detail and decision form
10. Department Pulse dashboard
11. CSV export
12. Visibility settings
13. Admin institution/department/user management

## 10. Release acceptance checklist

-   [ ] Student registers and completes profile.
-   [ ] Student sets profile visibility.
-   [ ] Student submits achievement evidence.
-   [ ] Authorized mentor reviews evidence.
-   [ ] Student creates project and adds team members.
-   [ ] Student requests stage transition with evidence.
-   [ ] Mentor approves, requests changes, or rejects.
-   [ ] Approved transitions appear in history.
-   [ ] Department dashboard shows accurate aggregates.
-   [ ] CSV export respects permissions and date range.
-   [ ] RLS and API authorization tests pass.
-   [ ] Private evidence is inaccessible to unauthorized users.
-   [ ] Demo data is clearly labelled.
-   [ ] Pilot users complete workflows successfully.

## 11. Pilot metrics

  -----------------------------------------------------------------------
  Metric                  Definition              Initial hypothesis
  ----------------------- ----------------------- -----------------------
  Student activation      Activated accounts /    60%+
                          invited students        

  Profile completion      Required fields plus at 70%+
                          least one               
                          project/evidence item   

  Project submissions     Distinct projects       20
                          submitted during pilot  

  Review turnaround       Median time to first    ≤ 7 days
                          mentor decision         

  Evidence review         Submissions with        90%+
  coverage                decision / total        
                          submissions             

  Stage progression       Projects advancing one  Track baseline
                          approved stage          

  Reporting effort        Time to prepare         Measure reduction
                          department summary      

  User trust              Positive feedback on    80% positive
                          visibility and          
                          verification clarity    
  -----------------------------------------------------------------------

Targets are hypotheses. Report actual sample size, period, and
measurement method.

## 12. Decisions required before pilot

-   Select pilot department and faculty sponsor.
-   Choose student identity verification method.
-   Define who can verify achievements.
-   Define evidence required for each stage.
-   Confirm public profile fields and institution policy.
-   Agree on data retention and deletion.
-   Confirm institutional hosting/security requirements.
