# STATE: what is true today

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: anyone quoting a count | Classification: internal
Current as of: 8d8f689 (main), 2026-12-31

This is the one place for counts, versions and run results. Other documents link here and do not copy these numbers.

## Build and tests
| Item | Value | Command that produced it | Date |
| --- | --- | --- | --- |
| Unit tests | 664 passed in 132 files | CI on 8d8f689 (`npm test`) | 2026-12-31 |
| Types | 0 errors | `npm run typecheck` | 2026-12-20 |
| Lint | no output (clean) | `npm run lint` | 2026-12-20 |
| Coverage | NOT MEASURED | n/a | n/a |
| E2E, flows, live | NOT RUN in this sync | `npm run test:e2e` | n/a |

## Verification run, 2026-12-25, clean worktree `dev/docs-suite` from fcf16cc
| Command | Result |
| --- | --- |
| `npm run typecheck`, `lint`, `build`, `test:claims`, `test:contrast`, `test:sql` | exit 0 |
| `npm test` | 664 passed in CI; some tests time out locally when the machine is overloaded |
| `npm run test:e2e` (port 3211) | 121 passed, after the avatar contrast fix (26 failed before it) |
| `npm run test:flows` (port 3212) | 49 passed |
| `npm audit --audit-level=high` | FAILS: parse5 (high, denial of service), pulled in by `jsdom@26` (development only) |

At 685c1bb (another session's commits) plus this branch: `npm test` 329 passed; `test:claims` passes only with the 125/125 fix carried here. On the same base: `test:flows` 49 passed; `test:e2e` 117 passed, 4 failed in `dialogs-a11y.spec.ts` at default workers, and that file passed 24 of 24 with `--workers=2` (load-sensitive).

## Versions and environments
| Component | Version | Where it runs |
| --- | --- | --- |
| Node | 24.15.0 local; CI uses 22 (`.github/workflows/ci.yml`); README says 22.12+ minimum | local, CI |
| Next.js | ^16.4.6 | local, Vercel (config in `vercel.json`) |
| React | ^19.3.1 | same |
| TypeScript | ^5.7.3 | build |
| Vitest | ^5.1.2 | local, CI |
| Playwright | ^1.50.1 | local |
| Supabase JS | ^2.48.1 | no hosted project yet; hosting accounts deferred 2026-12-09 (TRACKER Q3) |

## Counts that other documents quote
Pages (`app/**/page.tsx`) 30 | Route handlers (`app/**/route.ts`) 4 | Migrations 38 | Tables created in migrations 23 | Unit test files 132 | RLS policy statements 84 | `security definer` occurrences 56 | Storage buckets 1 | Server-action files 21, exported async functions 88 (pages, routes, migrations and test files counted 2026-12-31; other counts from `grep` on 2026-12-25)

"Route" in older documents (24 in `blueprint.md`) is not defined; use the counts above until GLOSSARY and a recount settle it.

## Documentation gates (2026-12-20)
| Gate | Result | Evidence |
| --- | --- | --- |
| G1 Links, G2 IDs, G3 Headers | green | `python3 tools/docs_check.py --root docs --map docs/DOC_MAP.yml --defs goals.md --defs PRD.md`: 0 errors; warnings are open placeholders, stale-since-stamp (uncommitted changes) and 46 requirement IDs not yet named in any test |
| G4 Diagrams | READ only: 9 Mermaid blocks, brackets balanced; no validator installed, not parsed | script scan |
| G5 Commands | partly: every `npm run` name in the docs exists in `package.json` (one is a `landing/` script); outputs not re-run | script scan |
| G6 Numbers | green for counts quoted: 23 tables matches 23 `create table` statements in migrations; 38 migrations matches the folder | `grep`, `ls` |
| G7 Traceability | group level only | [TRACEABILITY](TRACEABILITY.md) |
| G12 Fresh review | done 2026-12-20 as a fresh-context read: 23 findings; 19 fixed, 4 open (below) | this sync |

## Open findings from the G12 review
- Requirement IDs are not in test titles (46 of 46), so G7 stays group level.
- Env vars: no registry; `NEXT_PUBLIC_DEMO_VIDEO_URL` appears only in ANALYSIS_REPORT.md, no consumer found in `app`, `lib`, `proxy.ts` (not searched elsewhere).
- Counts of definer functions (54) and policies (83) in TRACKER and REVIEW_PACK are not in STATE yet.
- NOT_MEASURED rows lack dates and commands for LCP and capacity.

## Open blockers
See [AUDIT_2026-12-20](reports/AUDIT_2026-12-20.md) findings 3, 5 and 9, and [TRACKER](../TRACKER.md).

## Last sync
Commit 1cd6c9a | 2026-12-20 | Tier 0 build

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Created from audit |
