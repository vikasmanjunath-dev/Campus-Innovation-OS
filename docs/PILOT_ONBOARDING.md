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

## 5. Structured Feedback & Bug Report Rubric

Feedback from participants will be collected via weekly 5-minute surveys rating:
1. **Clarity of Stage Requirements**: 1 (Ambiguous) to 5 (Crystal Clear).
2. **Review Turnaround Speed**: Did feedback arrive within 72 hours?
3. **Collaboration Friction**: Was discovering and joining team projects intuitive?
4. **Data Privacy Confidence**: Do students feel their unapproved ideas and draft projects are protected?

Critical issues will be logged with severity:
- **Blocker**: Stage transition transaction failure, unauthorized data exposure, auth lockout.
- **Major**: Evidence upload failure, notification latency, incorrect KPI calculations.
- **Minor**: Layout misalignment, copy clarity, cosmetic badge formatting.

---

## 6. Pilot Completion & Expansion Sign-Off

Criteria to graduate from single-department pilot to campus-wide deployment:
- [ ] 100% of pilot stage transitions executed without atomic database errors.
- [ ] Zero unauthorized access incidents across student projects and private storage.
- [ ] Median faculty review turnaround maintained under 3.0 calendar days.
- [ ] At least 80% student and faculty satisfaction score on weekly rubrics.
- [ ] Successful HOD sign-off on exported department accreditation reports.
