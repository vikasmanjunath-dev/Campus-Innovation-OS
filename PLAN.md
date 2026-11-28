# Plan
Owns WHEN and ORDER. Targets: [goals.md](goals.md). Design, risks: [blueprint.md](blueprint.md). Task status: [TRACKER.md](TRACKER.md). Earlier phases: [docs/PLAN.md](docs/PLAN.md).

| M | Goal | Scope | Exit (testable) | Window / effort P50–P90 | Demo |
|---|---|---|---|---|---|
| M0 Foundation | build, schema, tests | done | suites exit 0 | done | — |
| M1 Skeleton | student → mentor loop | done | live suite passes locally | done | — |
| M2 MVP | PRD scope | done; gaps: REQUIREMENTS_STATUS | walkthroughs pass | done | demo mode |
| M3 Hardening | safe for real users (O1) | T-013…T-023, T-029, T-030 | KR1.1–1.3; no open risk scored ≥15 without owner action | 11-30 → 12-18 / 45–70 h | staging walkthrough |
| M4 Launch | run pilot (O2–O4) | T-024…T-027 | 4 weeks run, KRs recorded | 01-11 → 02-07 / 20–35 h | weekly numbers |
| M5 Decide | continue, pivot, stop | T-028 | written decision | by 02-15 / 4–6 h | results |

Dates 2026-11-30 to 2027-02-15 [A-003]. Dec 19 – Jan 10 is buffer and break.

## Critical path
```mermaid
flowchart LR
  B03 --> T020[T-020 staging] --> T021[T-021 restore drill] --> T024[T-024 onboard]
  B01 --> T022[T-022 deletion] --> T024
  B04 --> T019[T-019 CI]  --> T024
  S[sponsor Q1] --> T024 --> T025[T-025 run] --> T028[T-028 decide]
```
Parallel, no input needed: T-013…T-018, T-023, T-029, T-030.

## Capacity
[A-006] 15 h/week × 3 weeks = 45 h for M3, equal to P50 and below P90 (70 h). With 20% buffer on P90 (84 h) M3 does not fit by hand; delegate unblocked tasks to agents, else cut T-023 then T-016 to after launch. Spend: ₹0 planned (N9).

## Release
Staging → 3 testers → full cohort. Rollback: previous deployment; database from backup. Comms: sponsor weekly note; users told of outages and data handling before invite.

## Definitions
- **Ready:** acceptance check written, no unanswered blocker, ≤8 h.
- **Done:** check passes, all suites exit 0, docs updated, committed.
- **Re-baseline:** a milestone slipping >20% needs a decision entry (blueprint §14) and new dates here.
