# Release checklist

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: fcf16cc, 2026-12-25

Question answered: what must pass before a release or a demo?

## Checklist
- [ ] `npm run typecheck`, `lint`, `test`, `test:claims`, `test:contrast`, `test:sql`, `build`
- [ ] `npm run test:e2e` and `npm run test:flows`
- [ ] `npm audit --audit-level=high`
- [ ] [STATE](STATE.md) restamped; [CHANGELOG](CHANGELOG.md) updated
- [ ] Migrations applied to the target (see [RUNBOOK](RUNBOOK.md))

## Demo path (demo mode)
Student creates a project and requests the next stage, mentor approves, student sees the result, department overview shows it. The scripted version is `tests/flows/demo.spec.ts`. Fallback: restart the server; demo data resets (see ADR-0002).

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created |
