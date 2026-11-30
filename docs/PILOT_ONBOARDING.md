# Campus Innovation OS — Department Pilot Onboarding Runbook

> Accounts: students are active on sign-up; mentors need approval at `/dashboard/department/members`; the first administrator is set up as in [RUNBOOK.md](RUNBOOK.md).

This guide outlines the operational rollout, role configuration, test protocols, and feedback mechanisms for the pilot deployment of Campus Innovation OS.

---

## 1. Pilot Scope & Governance

- **Target Institution**: Apex Institute of Technology (`apex-tech`)
- **Pilot Department**: Department of Computer Science & Engineering (`CSE`)
- **Duration**: 4-Week Structured Pilot Cohort
- **Cohort Size**: 1 Department HOD, 3 Faculty Mentors, 25 Student Builders (5-8 Active Projects)
- **Primary Goals**:
  1. Validate student adoption of the Campus Builders Profile and evidence-backed achievement submissions.
  2. Test the sequential 5-stage lifecycle state machine (`Idea` → `Prototype` → `Validation` → `Pilot` → `Launched`) under real mentor supervision.
  3. Confirm that mentor median review turnaround stays within 7 days (stretch 3, see goals.md KR3.1) using the dedicated review queue.
  4. Verify that HOD Department Pulse analytics generate reliable, accreditation-ready CSV reports without leaking unverified claims.

---

## 2. Institutional Role Directory & Provisioning

| Persona | Name | Pilot Email | Role in System | Department | Responsibilities |
|:---|:---|:---|:---|:---|:---|
| **HOD / Department Admin** | Dr. A. Sharma | `hod.cse@institution.edu` | `department_admin` | CSE | Oversee department KPIs, review turnaround SLAs, verified achievement audits, CSV report exports. |
| **Faculty Mentor #1** | Prof. R. Kulkarni | `mentor.kulkarni@institution.edu` | `mentor` | CSE | Supervise AI/Systems projects, inspect private evidence files, approve/request changes on stage transitions. |
| **Faculty Mentor #2** | Prof. S. Sen | `mentor.sen@institution.edu` | `mentor` | CSE | Supervise Web/IoT projects, provide structured feedback (min 10 chars), review student achievement claims. |
| **Student Lead #1** | Aarav Mehta | `aarav.cse@student.edu` | `student` | CSE | Lead on AeroMesh IoT Project, invite collaborators, submit evidence-backed stage requests. |
| **Student Collaborator** | Priya Sharma | `priya.cse@student.edu` | `student` | CSE | Accept team invitations, earn collaborator points (+5), submit verified hackathon achievements. |

---

## 3. Weekly Pilot Execution Timeline

```
Week 1: Identity & Profiles
├── Student signup & public slug reservation (/u/[slug])
├── Skills, interests, and external links setup
└── Achievement submissions with private evidence PDF/images

Week 2: Projects & Collaboration
├── Project creation (+10 Project Points)
├── Open Collaboration Hub listings posted (/dashboard/student/collaborate)
└── Team invitations sent and accepted (+5 Project Points)

Week 3: Evidence & Stage Progression
├── Evidence-backed stage transition requests (Idea -> Prototype)
├── File uploads to private storage bucket (10MB limit)
└── Progress narratives and test benchmarks documented

Week 4: Review, Analytics & Sign-off
├── Faculty mentor review queue triage (Approve / Request Changes / Reject)
├── Transactional stage promotion (+25 Project Points)
├── HOD Department Pulse review (Recharts funnels & KPIs)
└── Accreditation CSV report export & retrospective survey
```

---

## 4. Role-Specific Testing Checklists

### A. Student Builder Checklist
- [ ] Sign up with institutional email and reserve unique slug handle.
- [ ] Toggle profile visibility between `private`, `institution_only`, and `public`.
- [ ] Submit at least one verifiable achievement (hackathon, paper, or competition) with attachment.
- [ ] Create a new project with Problem Statement, Solution, Expected Outcome, and Tech Stack.
- [ ] Inspect stage-specific tips on the Project Workspace page.
- [ ] Submit a stage transition request with uploaded evidence file.
- [ ] Test the Open Collaboration Hub: post an opportunity or apply to an existing listing.

### B. Faculty Mentor Checklist
- [ ] Log in and verify direct landing on `/dashboard/mentor`.
- [ ] Inspect the **Review Queue** (`/dashboard/mentor/queue`) for pending student stage requests.
- [ ] Click "Inspect Evidence" to generate and verify a short-lived (900s) private signed URL.
- [ ] Test "Request Changes" workflow with constructive feedback.
- [ ] Test "Approve" workflow and verify atomic project advancement to the next sequential stage.
- [ ] Verify that review history is immutably logged in `/dashboard/mentor/history`.

### C. HOD / Department Admin Checklist
- [ ] Log in and access `/dashboard/department`.
- [ ] Verify that the 5-stage funnel BarChart reflects live project counts accurately.
- [ ] Switch date range filters (`30d`, `semester`, `academic_year`, `all`) and verify KPI updates.
- [ ] Confirm that self-reported student achievements remain separated from faculty-verified credentials.
- [ ] Click "Export CSV Report" and verify that the downloaded RFC-4180 file contains:
  1. Stage distribution breakdown.
  2. Verified student achievements list (excluding unverified drafts).
  3. Mentor workload and review turnaround metrics.
- [ ] Verify zero student passwords, auth tokens, or private contact records appear in the export.

---

## 5. Measurement

Targets live in [goals.md](../goals.md); numbers come from `scripts/pilot-metrics.sql` ([RUNBOOK.md](RUNBOOK.md)).

**Trust survey (KR3.3)**, once in week 4, anonymous, at least 15 answers. Rate 1 (strongly disagree) to 5 (strongly agree):
1. I know who can see each thing I put on the platform. (Mentors: each thing I review.)
2. I can tell what has been verified by faculty and what is self-reported.
3. Optional, free text: what would stop you using it next term?

Positive means 4 or 5 on **both** 1 and 2. Report positive ÷ answers.

**Report timing (KR4.1)**, same person both times. Baseline before 2027-01-11 with the current method, repeat in week 4 with the CSV export. Task: "list projects by stage and verified achievements for this term, ready to send". Start the clock at the request, stop when the HOD would send it. Record minutes and what was used.

**Weekly note** (one per week, to the sponsor):

```
Week _ (dates)
Numbers: paste the pilot-metrics output
Guardrails: all zero? uptime? spend?
Kill criteria (goals.md): any triggered or close?
Problems: blocker / major / minor
Next week:
```

Severity: **Blocker** = stage decision fails, data exposed, sign-in locked out · **Major** = upload fails, wrong KPI, late notification · **Minor** = layout or wording.

---

## 6. Pilot Completion

Continue, pivot or stop is decided against the success and kill criteria in [goals.md](../goals.md), recorded as T-028.
