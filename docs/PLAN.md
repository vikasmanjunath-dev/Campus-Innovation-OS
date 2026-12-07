# Build plan (from 27 Nov 2026)

Status lives in [TRACKER.md](TRACKER.md). Each phase is done only when SQL scenarios, `tsc`, lint, Vitest and `next build` pass.

| # | Phase | Scope | Closes |
|---|---|---|---|
| P1 | Database | One migration: invitation/application RPCs, student search, membership guard and decision RPC, notifications, audit-forgery fix | Security 5, 8 |
| P2 | Collaboration loop | Real student search, accept invitation, owner reviews applications | L5, L6, L7 |
| P3 | People | Membership approval screen, assign a mentor to an existing project | Mentor approval gap |
| P4 | Reporting | Department pages and CSV computed from data, live admin roster and audit log | Static dashboards |
| P5 | Notifications | In-app notices for decisions, invitations, applications | PRD 6.7 |
| P6 | Quality | Tests for new logic, regenerate consolidated SQL, remove mock fallbacks in live mode | L9 |
| P7 | Docs | PRD status, TRD, architecture, data model, API, security, testing, runbook, ADRs, RFCs, changelog, index | |

| P8 | Requirements gaps | Archive, mentor feedback, add department, period counts | PROJ-09, MENT-05, DASH-04, ADMIN-01 (part) |

## Done since
P9: database scenarios, demo journeys and CI in the repository. P10: several evidence files, project editing, milestones, paged lists. P11: drafts, role changes, department renaming, data export, database audit events. P12: report-only CSP, error screens, submission limits, upload cleanup, live-mode tests.

## Next
- Repeat the real-backend test on a hosted Supabase project, with real email delivery.
- Carry out account deletion (requests are collected; needs the institution's retention policy).
- Enforce the CSP after watching reports; report aggregation in SQL (RFC 0003).

## Backlog (not started, needs a decision or outside service)
- Email delivery of notifications (needs a provider and keys).
- Running against a hosted Supabase project (needs your project and keys).
- Rate limiting, error monitoring, backups (hosting choices).

## Rules
- Live mode never shows sample data; demo mode never calls the server.
- Privileged writes go through `SECURITY DEFINER` functions that check the caller.
- Landing page and existing visual design stay unchanged.
