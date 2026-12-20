# Plan
Owns WHEN and ORDER. Targets: [goals.md](goals.md). Design, risks: [blueprint.md](blueprint.md). Task status: [TRACKER.md](TRACKER.md). Earlier phases: [docs/PLAN.md](docs/PLAN.md).

| M | Goal | Scope | Exit (testable) | Window / effort P50–P90 | Demo |
|---|---|---|---|---|---|
| M0 Foundation | build, schema, tests | done | suites exit 0 | done | — |
| M1 Skeleton | student → mentor loop | done | live suite passes locally | done | — |
| M2 MVP | PRD scope | done; gaps: REQUIREMENTS_STATUS | walkthroughs pass | done | demo mode |
| M3 Hardening | safe for real users (O1) | T-013…T-023, T-029…T-045, T-047…T-052, T-054…T-076 | KR1.1–1.3; open risks ≥15 have an owner action | by 01-08 (D-008); ~15 h left (54 of 57 done) | staging walkthrough |
| M4 Launch | run pilot (O2–O4) | T-024…T-027 | 4 weeks run, KRs recorded | 01-11 → 02-07 / 20–35 h | weekly numbers |
| M5 Decide | continue, pivot, stop | T-028, T-046, T-053 | written decision | by 02-15 / 4–10 h | results |

Dates 2026-11-30 to 2027-02-15 [A-003]. Dec 19 – Jan 10 is buffer and break.

## Critical path
```mermaid
flowchart LR
  Q3[owner creates Supabase + Vercel] --> T020[T-020 staging] --> T021[T-021 restore drill] --> T047[T-047 alerts] --> T024[T-024 onboard]
  Q2[institution confirms retention] --> T045[T-045 notice in app] --> T024
  Q1[named sponsor] --> T024 --> T025[T-025 run] --> T028[T-028 decide]
```
T-045 done; nothing else in M3 is unblocked.

## Capacity
[F] Unblocked build work finished by 2026-11-29, ahead of the 11-30 start; no re-baseline. Remaining M3: T-020 8 h, T-021 4 h, T-047 3 h = 15 h, P90 23 h with buffer against 45 h available [A-006]. Schedule risk is now waiting on people, not effort. Spend: ₹0 planned (N9).

## Release
Staging → 3 testers → full cohort. Rollback: previous deployment; database from backup. Comms: sponsor weekly note; users told of outages and data handling before invite.

## Definitions
- **Ready:** acceptance check written, no unanswered blocker, ≤8 h.
- **Done:** check passes, all suites exit 0, docs updated, committed.
- **Re-baseline:** a milestone slipping >20% needs a decision entry (blueprint §14) and new dates here.
