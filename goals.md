# Goals
Owns WHY and success. Requirements: [PRD.md](PRD.md). Design: [blueprint.md](blueprint.md). Schedule: [PLAN.md](PLAN.md). State: [TRACKER.md](TRACKER.md).
Tags: [F] fact · [A] assumption · [R] risk.

**Vision:** one trusted record of student innovation, from idea to launch, verified by humans.

**Problem** [A, no user research yet: A-001]: student work is scattered across GitHub, certificates, chats and spreadsheets; projects stall after prototype; departments compile reports by hand.

| Persona | Job to be done | Pain | Switching cost | Activation moment |
|---|---|---|---|---|
| Student | prove what I built | M | low | first verified item |
| Mentor | clear reviews quickly, on record | M | **high** (extra work) | first decision in <5 min |
| HOD | report innovation without chasing | H, seasonal | med | first CSV from real data |
| Platform admin | set up departments and roles | L | low | members approved |

**Wedge:** evidence + faculty verification + department rollup. Alternatives: spreadsheets and forms (free, unverified), LinkedIn/GitHub (no verification), LMS/ERP (no project lifecycle). [A-002]

**North Star:** verified progress events per month (approved stage transitions + verified achievements).
Inputs: activated students · submissions per active student · % decided · median review days.

## OKRs
| KR | Baseline → target | By | Source |
|---|---|---|---|
| **O1 Safe to pilot** | | | |
| KR1.1 live journeys on hosted staging | 0 → 19/19 | 2027-01-08 (was 2026-12-18, D-008) | `npm run test:live` |
| KR1.2 CI green on GitHub | never run → green · **met 2026-11-28** [F] | 2026-12-11 | Actions |
| KR1.3 retention rule agreed, deletion rehearsed, users shown the notice | rehearsed in SQL [F]; rule and notice pending | 2027-01-08 (was 2026-12-18, D-008) | signed note, runbook log, sign-up page |
| **O2 Students use it** | | | |
| KR2.1 activation (profile saved) of invited | 0 → ≥60% | 2027-01-24 | `profiles` |
| KR2.2 projects / stage requests | 0 → ≥8 / ≥20 | 2027-02-07 | `projects`, `stage_requests` |
| KR2.3 profile complete + ≥1 project or evidence | 0 → ≥70% | 2027-02-07 | `profiles`, `evidence_files` |
| **O3 Review loop works** | | | |
| KR3.1 median days to first decision | none → ≤7 (stretch 3) | 2027-02-07 | `stage_requests`, `reviews` |
| KR3.2 submissions decided | none → ≥90% | 2027-02-07 | same |
| KR3.3 users positive on visibility and verification clarity | none → ≥80%, n≥15 | 2027-02-07 | survey |
| **O4 HOD saves time** | | | |
| KR4.1 minutes to produce department summary | measure by 2027-01-11 → ≤10 | 2027-02-07 | timed task |

Dates and cohort (1 department, 1 HOD, 3 mentors, 25 students, 4 weeks) are [A-003].

**Guardrails (must stay at):** private-data exposures 0 · self-verifications 0 · lost evidence files 0 · uptime ≥99.5% during pilot (measured by T-047 alerts; unmeasured until then) · paid spend 0 without approval.

## Scope
| Must | Should | Could | Won't (PRD §4) |
|---|---|---|---|
| profiles, evidence, stages, mentor review, Pulse, CSV, privacy, audit | in-app notices, collaboration, deletion requests | email notices, institution management, recruiter view | ERP/LMS, social feed, rankings, AI certification, scraping, accreditation claims |

## Success and kill criteria
**Success (2027-02-15 review):** KR2.1, KR3.1, KR3.2 met, and sponsor asks to continue.

| Stop or pivot if | When | Action |
|---|---|---|
| any private data visible to the wrong user | any time | take offline, fix, notify |
| no named sponsor and department | 2027-01-08 (2026-12-18 passed unmet; postponed per D-008) | postpone pilot |
| activation <30% | 2027-01-24 | interview 8 students, fix onboarding before inviting more |
| <3 stage requests | 2027-01-24 | pivot to achievements and portfolio only |
| median review >14 days | 2027-02-07 | redesign mentor workflow or drop stage gating |

**Cheapest test of the riskiest assumption (A-004, mentors will review):** before 2027-01-08 (D-008), give 2 mentors 5 sample requests on the demo; pass = both finish in <25 min and say they would do it weekly.

**10x option (not scoped):** verified record accepted by employers or accreditation bodies; test only after the pilot.
