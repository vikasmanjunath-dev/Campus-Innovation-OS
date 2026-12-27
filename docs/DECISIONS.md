# DECISIONS and open questions

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: owner, reviewer | Classification: internal
Current as of: 1cd6c9a, 2026-12-20

Question answered: which choices were made, and what is waiting on a human?

## Decided
| ID | Decision | File |
| --- | --- | --- |
| ADR-0001 | Database enforces authorization | [adr/0001-database-authorization.md](adr/0001-database-authorization.md) |
| ADR-0002 | Demo mode | [adr/0002-demo-mode.md](adr/0002-demo-mode.md) |
| ADR-0003 | Static landing page | [adr/0003-static-landing.md](adr/0003-static-landing.md) |
| ADR-0004 | Trigger-based notifications | [adr/0004-trigger-notifications.md](adr/0004-trigger-notifications.md) |
| ADR-0005 | Report logic | [adr/0005-report-logic.md](adr/0005-report-logic.md) |

Proposals are in `rfc/` (0001 email notifications, 0002 rate limiting and CSP, 0003 multi-department).

## Pending (the owner decides)
| ID | Question | Recommendation | Cost of waiting |
| --- | --- | --- | --- |
| OQ-01 | Which copy is canonical? Root `TRACKER.md`, `PLAN.md`, `blueprint.md` are live in git (commits of 2026-12-21); the 2026-12-20 move into `docs/` was not kept | Delete or mark the stale `docs/TRACKER.md` and `docs/PLAN.md` | Readers may open the old copy |
| OQ-02 | Quality bar: prototype, demo or pilot? | Pilot (pilot onboarding doc exists) | Threat model and licence register unscheduled |
| OQ-03 | Retention period 3 years: confirm | See TRACKER Q2 (a different list from OQ-nn) | Privacy notice stays draft |

## Assumptions
A-001 to A-nnn are defined in [blueprint](../blueprint.md). A-004 (mentors review weekly) is tested by [MENTOR_TEST](MENTOR_TEST.md).

| ID | Assumption | Reason |
| --- | --- | --- |
| A-01 | Depth is "demo" until OQ-02 is answered | Matches the existing doc set |

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Created |
