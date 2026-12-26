# NOT_MEASURED: claims register

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: anyone writing a quality claim | Classification: internal
Current as of: 1cd6c9a, 2026-12-20

Question answered: what may we say, what may we not say yet, and what evidence unlocks each claim?
Targets come from the NFR table in [blueprint.md](../blueprint.md) (N1 to N8). Facts come from [STATE](STATE.md).

| Claim | May say now | Must not say yet | Evidence that unlocks it |
| --- | --- | --- | --- |
| Tests pass | 294 passed in 50 files, local, 2026-12-20 | "fully tested", any coverage percentage | A coverage run with exclusions listed |
| Landing speed | LCP 0.48 s, emulated phone, local (blueprint N2) | "fast on real phones" | Field data from the hosted site |
| Capacity | 5,922 reads in 60 s, 0 errors, local (N7) | "supports 200 concurrent users" | A hosted load test |
| Department report speed | overview 1.1 s on local data (N5) | "handles 5,000 projects" | Large-data check, currently blocked (TRACKER) |
| Availability and recovery | nothing | "99.5% uptime", RPO 24 h, RTO 8 h (N3, N4) | Hosted monitoring and a restore drill (T-021) |
| Accessibility | automated basics, one keyboard journey, 24 px targets on 24 listed pages of 30 (N6) | "WCAG 2.2 AA compliant" | Full audit with assistive technology |
| Security | RLS scenarios per table and role pass locally (`tests/sql`) | "secure" | Second-person permission review (T-027, R-004) |
| Privacy | draft notice at `/privacy` | "DPDP compliant" | Institution and legal approval, retention confirmed (Q2) |
| Mentor review habit | nothing | "mentors will review weekly" (A-004) | Mentor test with two real mentors |

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Created |
