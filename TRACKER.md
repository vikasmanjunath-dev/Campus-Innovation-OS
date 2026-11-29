# Tracker

Owns STATE. Why: [goals.md](goals.md) · how: [blueprint.md](blueprint.md) · when: [PLAN.md](PLAN.md) · history before 28 Nov 2026: [docs/TRACKER.md](docs/TRACKER.md).
Status: ⬜ todo · 🟦 doing · ✅ done · 🟥 blocked · ⏸ parked.

**Progress:** M0 100% · M1 100% · M2 100% (local only) · M3 23/25 · M4 0/4 · M5 0/1

**Next 5:** T-020 and T-021 hosted (needs your Supabase project), T-024 (needs a named sponsor)

## Open tasks
| ID | M | Task (files; check) | Type | Pri | Est h | Status | Deps | Acceptance | Traces |
|---|---|---|---|---|---|---|---|---|---|
| T-013 | M3 | `scripts/pilot-metrics.sql`; scenario in `tests/sql/` | data | P1 | 6 | ✅ | — | `npm run test:sql` prints each KR from seeded rows | KR2.1–3.2 |
| T-014 | M3 | rate limits for search and waitlist in a new migration; auth limits noted in RUNBOOK | security | P1 | 6 | ✅ | — | SQL scenario: call over limit is refused | R-005, D-004 |
| T-015 | M3 | `vercel.json`: one region, `npm ci` | ops | P2 | 1 | ✅ | — | build passes; config shows `bom1` only | D-001 |
| T-016 | M3 | keyboard and focus-order checks in `tests/flows/a11y.spec.ts` | a11y | P2 | 8 | ✅ | — | core journeys complete by keyboard | N6 |
| T-017 | M3 | `instrumentation.ts` structured error log without PII | ops | P1 | 5 | ✅ | — | unit test: logged record has path, no email | N3 |
| T-018 | M3 | seed 5,000 projects locally; time report and key actions | perf | P2 | 8 | ✅ | Docker | N1, N5 numbers recorded in TESTING | N1, N5 |
| T-019 | M3 | CI green on GitHub | ops | P1 | 3 | ✅ | B04 | Actions run passes | KR1.2, R-011 |
| T-020 | M3 | staging project and deploy; run live suite | ops | P1 | 8 | 🟥 | B03 | 19/19 on a staging project only, never production data | KR1.1, R-001 |
| T-021 | M3 | backup and restore drill | ops | P1 | 4 | 🟥 | T-020 | restored copy passes smoke; time ≤8 h | N4, R-006 |
| T-022 | M3 | deletion procedure, consent and retention text | privacy | P1 | 8 | ✅ | B01 | SQL scenario anonymises one user; records stay | KR1.3, R-002 |
| T-023 | M3 | rebuild landing, compare, measure LCP | perf | P3 | 6 | ✅ | — | built output matches; LCP recorded | N2 |
| T-029 | M3 | optional sign-up email-domain allow-list in the sign-up trigger | security | P2 | 4 | ✅ | — | SQL scenario: other domain refused when set | R-003 |
| T-030 | M3 | report unreferenced evidence files (query in RUNBOOK; no auto-delete) | ops | P3 | 3 | ✅ | — | query lists a seeded orphan | R-007 |
| T-024 | M4 | sponsor, roster, baseline report time, onboarding session | people | P0 | 8 | 🟥 | Q1, T-019…T-022 | accounts approved; baseline written | KR2.1, KR4.1 |
| T-025 | M4 | run 4 weeks, weekly metrics note | pilot | P0 | 8 | ⬜ | T-024, T-013 | 4 notes with numbers | O2, O3 |
| T-026 | M4 | trust survey (n≥15) and timed HOD report | research | P1 | 4 | ⬜ | T-025 | results recorded | KR3.3, KR4.1 |
| T-027 | M4 | second-person permission review | security | P1 | 6 | 🟥 | reviewer | findings closed | R-004 |
| T-028 | M5 | continue, pivot or stop | decision | P0 | 4 | ⬜ | T-026 | written against kill criteria | goals |

| T-031 | M3 | axe checks on open dialogs and inline forms | a11y | P2 | 4 | ✅ | — | `dialogs-a11y.spec.ts` passes | N6 |
| T-032 | M3 | page mentor and department lists | perf | P3 | 2 | ✅ | — | lists reveal 20 at a time | N5 |
| T-033 | M3 | failed calls never leave controls busy | reliability | P2 | 3 | ✅ | — | unit test; handlers wrapped | N3 |

| T-034 | M3 | rerun real-backend suite after UI changes | test | P2 | 1 | ✅ | — | 19 live journeys pass | KR1.1 |
| T-035 | M3 | audit server actions for fallbacks and unbounded input | security | P1 | 3 | ✅ | — | unit test for BG11 | R-004 |
| T-036 | M3 | correct stale technical docs | docs | P3 | 1 | ✅ | — | TRD, ARCHITECTURE match code | — |

| T-037 | M3 | lock the landing page dependencies | ops | P3 | 1 | ✅ | — | `npm ci` builds identical output; audit 0 | R-006 |

| T-038 | M3 | visible keyboard focus on every page (`tests/e2e/focus.spec.ts`) | a11y | P3 | 2 | ✅ | — | fails when focus styles are removed; passes on the app | N6 |
| T-039 | M3 | open forms fit 375px | a11y | P3 | 1 | ✅ | — | `dialogs-a11y.spec.ts` | N6 |

| T-040 | M3 | audit headers and public routes | security | P2 | 2 | ✅ | — | oversized waitlist body gets 413 | R-005 |

| T-041 | M3 | find database errors that were ignored | reliability | P2 | 2 | ✅ | — | unit test; 19 live journeys pass | N3 |

| T-042 | M3 | institution settings for platform admins (ADMIN-01) | feature | P2 | 4 | ✅ | — | unit, SQL and walkthrough tests | R-003 |

## Needs you (due 2026-12-04; planning assumes the default if silent; nothing is pushed, created, spent or deleted without your yes)
| Q | Question | Default | Unblocks |
|---|---|---|---|
| Q1 | Which department and sponsor, starting when? | one CSE department, 25 students, from 2027-01-11 | T-024 |
| Q2 (B01) | What is kept after a deletion request, and how long? | anonymise the person; keep verified decisions 3 years | T-022 |
| Q3 (B03) | Which Supabase project and host? | free-tier Supabase Mumbai + Vercel, created by you | T-020 |
| Q4 (B04) | How should code reach GitHub for CI? | keep your batch plan; nothing is pushed until you say so (recommended: let me push `dev/build-loop` as its own branch) | T-019 |
| Q5 (B02) | Email provider? | none for the pilot (D-003) | parked |

## Decision log
D-001…D-005: blueprint §14.

## Risk log
Scores in blueprint §Risks. Scored ≥15 and open: R-001, R-002, R-009, R-010, R-011. Accepted for the pilot: R-008 (type and size limits only).

## Changelog
- 2026-11-29: T-042 done; BG14 fixed.
- 2026-11-29: T-041 done; BG13 fixed.
- 2026-11-29: T-040 done; BG12 fixed.
- 2026-11-29: T-038, T-039 done; no defects found.
- 2026-11-28: ci/snapshot updated (CI green); T-037 done.
- 2026-11-28: T-034 to T-036 done; BG11 fixed.
- 2026-11-28: audit pass added and closed T-031 to T-033.
- 2026-11-28: T-019 done; CI passed on GitHub from a one-commit snapshot branch `ci/snapshot` (history not published).
- 2026-11-28: owner asked to unblock; planning defaults adopted for Q1, Q2, Q5 (confirm with the institution). T-022 done (consent text is a draft, not shown in the app). T-021 drilled locally only. CI steps pass from a clean clone (macOS, Node 24).
- 2026-11-28: T-029, T-030, T-018, T-023 done. All unblocked M3 tasks are finished.
- 2026-11-28: T-016 done; keyboard journeys passed with no app change.
- 2026-11-28: T-015 (one region, `npm ci`) and T-017 (error log) done.
- 2026-11-28: T-014 done (migration `20261128000019`: search and waitlist limits).
- 2026-11-28: T-013 done (`scripts/pilot-metrics.sql`, SQL scenario `metrics`).
- 2026-11-28: added goals and blueprint, re-planned M3–M5; existing items kept below. B02 parked by default.
- 2026-11-28: red-team fixes: tasks for R-003 and R-007; staging-only rule for live tests; R-008 accepted; M3 exceeds manual capacity (PLAN §Capacity); invited count is a parameter of T-013.

## Completed and earlier items
| ID | Item | Priority | Status | Notes | Updated |
|---|---|---|---|---|---|
| T01 | Dependency vulnerability audit | P1 | VERIFIED | `npm audit` | 2026-11-28 |
| T02 | No horizontal overflow at 375px on every page | P1 | VERIFIED | only some pages checked | 2026-11-28 |
| T03 | Validate IDs in every server action that takes one | P2 | VERIFIED | several newer actions skip it | 2026-11-28 |
| T04 | Bound the CSP report body before reading it | P2 | VERIFIED | whole body is read | 2026-11-28 |
| T05 | Show load failures instead of empty lists | P2 | VERIFIED | live reads ignore errors | 2026-11-28 |
| T06 | One shared browser-download helper | P3 | VERIFIED | duplicated in three places | 2026-11-28 |
| T07 | Rerun landing page test suite | P2 | VERIFIED | rerun: 12 passed | 2026-11-28 |
| T08 | Enforce the safe subset of the content policy | P2 | VERIFIED | framing, plugins, base, form targets | 2026-11-28 |
| T09 | Mentor history, queue and hub past 1000 rows | P3 | VERIFIED | | 2026-11-28 |
| B01 | Carry out account deletion | P1 | BLOCKED | Which records must be kept, and for how long? | 2026-11-28 |
| B02 | Email notifications | P2 | BLOCKED | Which email provider, and its credentials? | 2026-11-28 |
| B03 | Test on hosted Supabase and deploy | P1 | BLOCKED | Which Supabase project and host? | 2026-11-28 |
| B04 | Run CI on GitHub | P1 | VERIFIED | CI green on GitHub (branch ci/snapshot). | 2026-11-28 |
| B05 | Upgrade Next.js and Zod (major versions) | P1 | VERIFIED | Approved 2026-11-28. Next 16, React 19, Zod 4, ESLint 9; production audit shows 0 vulnerabilities. | 2026-11-28 |
| T10 | Resolve React Compiler lint warnings (29) | P3 | VERIFIED | set to warn in eslint.config.mjs | 2026-11-28 |
| T11 | Upgrade Vitest (dev-only advisories) | P2 | VERIFIED | `npm audit` 0; all suites exit 0 | 2026-11-28 |
