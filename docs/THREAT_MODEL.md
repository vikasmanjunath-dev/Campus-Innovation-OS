# Threat model

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: what could go wrong, what stops it, what is left?

## Assets
Accounts and roles; student work and evidence files; review decisions and audit log; waitlist emails; the service role key.

## Trust boundaries
```mermaid
flowchart LR
  B[Browser] -->|anon key, row security| D[(Postgres and storage)]
  B --> N[Next.js server]
  N -->|user session| D
  Op[Operator scripts] -->|service key| D
```
Reading: the database is the enforcement point; the service key bypasses it and stays server side.

## Threats
The STRIDE table lives in [blueprint](../blueprint.md); controls are listed in [SECURITY](SECURITY.md). Neither is copied here.

## Residual risks, not closed
| Risk | Next step | Owner |
| --- | --- | --- |
| Not verified on a hosted project (R-001) | hosting accounts (Q3) | owner |
| No independent permission review (R-004) | T-027 | second reviewer |
| Script CSP report-only (R-012) | review reports, then `CSP_ENFORCE=true` | builder |
| Uploads not virus scanned (R-008) | decide whether to add scanning | owner |
| Signed evidence links work for anyone holding them until expiry | accept or shorten | owner |

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
