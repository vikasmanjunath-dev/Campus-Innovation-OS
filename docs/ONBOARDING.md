# Onboarding

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: fcf16cc, 2026-12-25

Question answered: how do I get from a clone to a first change?

1. Use Node 22.12 or newer (CI uses 22).
2. `npm ci`
3. `npm run dev`, then open http://localhost:3000. With no Supabase variables the app runs on demo data ([ADR-0002](adr/0002-demo-mode.md)).
4. Before you push: `npm run typecheck`, `npm run lint`, `npm test`.
5. After changing server actions or migrations: `npm run docs:api`, `npm run db:consolidate`, `npm run docs:review` (CI compares the output).
6. Read [ARCHITECTURE](ARCHITECTURE.md), [DATA_MODEL](DATA_MODEL.md), [TESTING](TESTING.md). Variables: [ENV](ENV.md).

Only one person or agent should edit a checkout at a time; use `git worktree add` for a second one.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created |
