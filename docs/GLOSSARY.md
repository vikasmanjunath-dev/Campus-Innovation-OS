# GLOSSARY

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: new reader | Classification: internal
Current as of: 1cd6c9a, 2026-12-20

Question answered: what does each term, status word and ID prefix mean?

## Terms
| Term | Meaning |
| --- | --- |
| Demo mode | Run with sample data and no hosted database; see [ADR-0002](adr/0002-demo-mode.md) |
| RLS | Row-level security in Postgres; data rules live in the database ([ADR-0001](adr/0001-database-authorization.md)) |
| Page | A `page.tsx` under `app/` |
| Route handler | A `route.ts` under `app/` |
| Route | Do not use alone. Say "page" (30) or "route handler" (4). Old "24 routes" was the page list in `tests/flows/target-size.spec.ts` |
| Pulse | The department analytics dashboard |

## Status words
| Word | Meaning |
| --- | --- |
| VERIFIED | I ran it and saw the result, with date |
| READ | I read it, did not run it |
| NOT MEASURED | No evidence yet |
| Done / Partial / Not built | Build state in [REQUIREMENTS_STATUS](REQUIREMENTS_STATUS.md) |

## Document status words
| Word | Meaning |
| --- | --- |
| Draft | New, not yet reviewed by the owner |
| Existing | Written earlier; header added later, content not re-reviewed |
| Live | Actively maintained source (TRACKER, PLAN, blueprint) |
| Final | Approved, not expected to change |
| Superseded | Kept as history; a newer document owns the topic |

## ID prefixes
Requirement IDs (AUTH-, PROF-, ACH-, PROJ-, MENT-, DASH-, NOTIF-, ADMIN-) are defined in [REQUIREMENTS_STATUS](REQUIREMENTS_STATUS.md). ADR-nnnn and RFC-nnnn are the files in `adr/` and `rfc/`. Never renumber or reuse an ID.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Created |
