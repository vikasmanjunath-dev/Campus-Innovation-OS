# Test strategy

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: which level catches which risk?

| Level | Command | Catches |
| --- | --- | --- |
| Unit | `npm test` | validation, actions, components |
| Database scenarios | `npm run test:sql` | row security and definer functions |
| Demo journeys | `npm run test:flows` | user journeys after build |
| Browser checks | `npm run test:e2e` | accessibility, security surface |
| Real backend | `npm run test:live` | live mode on local Supabase |
| Claims and contrast | `npm run test:claims`, `test:contrast` | stale numbers on pages |

Entry: typecheck and lint clean. Exit: all of the above except live pass; live before a release. Results: [STATE](STATE.md). Commands and history: [TESTING](TESTING.md).
Not tested: hosted environment, concurrency on writes, assistive technology. Rule: every fixed defect gets a test that failed before the fix.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
