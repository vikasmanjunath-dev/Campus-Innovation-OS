# Observability

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: what is measured today and what alerts?

| Signal | Exists | Where |
| --- | --- | --- |
| Liveness and database reachability | yes | `/api/health`, `scripts/health-check.mjs` (exit 1 if not 200 `ok` within 3000 ms) |
| Server errors | one JSON line without emails, ids or queries | `lib/error-record.ts`; Next.js also prints raw errors, so treat logs as personal data |
| CSP violations | logged | `/api/csp-report` |
| Load test | manual | `scripts/load-test.mjs` |

## Not present
No alert routing, no dashboards, no service-level objective measured on a hosted system. The availability target (blueprint N3, 99.5%) is NOT MEASURED. Schedule the health check from a second machine once hosted.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
