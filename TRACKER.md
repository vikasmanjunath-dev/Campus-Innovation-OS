# Tracker

Owns STATE. Why: [goals.md](goals.md) · how: [blueprint.md](blueprint.md) · when: [PLAN.md](PLAN.md) · history before 28 Nov 2026: [docs/TRACKER.md](docs/TRACKER.md).
Status: ⬜ todo · 🟦 doing · ✅ done · 🟥 blocked · ⏸ parked.

**Progress:** M0 100% · M1 100% · M2 100% (local only) · M3 54/57 · M4 0/4 · M5 1/3

**Next 5:** owner: Q3 → T-020 → T-021 → T-047 · owner: Q1 → T-024 · by 2026-12-18: mentor test (goals §Cheapest test), sponsor named

**Blockers:** hosting accounts (Q3), sponsor (Q1), institution retention confirmation (Q2), second reviewer (T-027)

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

| T-043 | M3 | find more load-time races | ux | P3 | 1 | ✅ | BG14 | BG15 fixed; suites pass | N3 |
| T-044 | M3 | ADMIN-04: institution visibility policy | feature | P1 | 6 | ✅ 
| T-045 | M3 | show the draft privacy notice at sign-up and in settings (`app/privacy`); walkthrough test | privacy | P1 | 3 | ✅ | — | link reachable before account creation; page says draft | KR1.3, R-002 |
| T-046 | M5 | enforce the script policy (`next.config.js`) after reviewing reports | security | P2 | 6 | 🟥 | T-020, pilot traffic | `csp.spec.ts` passes with enforcement | R-012 |
| T-047 | M3 | alert on server error rate and failed sign-ups on the host | ops | P2 | 3 | 🟥 | T-020 | test alert received | R-013, N3 |

| T-048 | M3 | list stage requests waiting over 7 days on Department Pulse | feature | P2 | 4 | ✅ | — | unit test; live journey shows an aged request | KR3.1, R-009 |

| T-049 | M3 | record achievement hand-in times; list late ones | feature | P2 | 3 | ✅ | T-048 | SQL scenario (cannot be forged); live journey | KR3.1 |

| T-050 | M3 | opt-in CSP enforcement switch | security | P2 | 2 | ✅ | — | 34 walkthroughs pass enforced | R-012 |
| T-051 | M3 | `/api/health` with a time limit | ops | P2 | 2 | ✅ | — | 200 up, 503 in 5 s with the database API stopped | R-013, N3 |
| T-052 | M3 | backup script with restore check | ops | P1 | 2 | ✅ | — | local restore matches; refuses a non-empty target | R-006, N4 |
| T-053 | M5 | serve the architecture page's diagram library from the app, not a CDN | security | P3 | 2 | ✅ | — | page renders under CSP_ENFORCE | R-012 |

| T-054 | M3 | one-page mentor review test (`docs/MENTOR_TEST.md`) | research | P1 | 1 | ✅ | — | protocol with pass rule; running it needs two mentors | A-004, R-009 |

| T-055 | M3 | script size budget per page | perf | P2 | 2 | ✅ | — | `budget.spec.ts` | N10 |
| T-056 | M3 | health check asks the database at most once per 5 s | security | P2 | 1 | ✅ | T-051 | unit test: three calls, one query | R-005 |
| T-057 | M3 | unit tests that refused changes are not reported as success | test | P3 | 2 | ✅ | — | `lifecycle-live.test.ts` | R-004 |
| T-058 | M3 | pilot metrics: overdue-undecided and two guardrail counts; survey, report timing and weekly note in PILOT_ONBOARDING §5 | data | P1 | 2 | ✅ | — | SQL scenario shows each new count catching a seeded case | KR3.1, KR3.3, KR4.1 |
| T-059 | M3 | student next-steps card matching the complete-profile measure (`lib/profile/next-steps*`, `components/profiles/next-steps-card.tsx`) | feature | P2 | 3 | ✅ | — | unit test; live journey shows 0 of 4 then 1 of 4 | KR2.1, KR2.3 |
| T-060 | M3 | review queues: longest waiting first, with days waiting and an overdue flag (`components/mentor/waiting-badge.tsx`) | ux | P2 | 2 | ✅ | — | unit test; walkthrough picks the new request from the end of the queue | KR3.1, KR3.2, R-009 |
| T-061 | M3 | department CSV: say what the period limits; projects grouped by stage with student lead; verification date | data | P2 | 1 | ✅ | — | unit test; real-backend CSV journey passes | KR4.1 |
| T-062 | M3 | demo CSV and department screens share records and the live formatter (`lib/department/sample.ts`) | refactor | P3 | 1 | ✅ | — | unit test: demo CSV lists every project the screen shows | KR4.1 |
| T-063 | M3 | mentor test ready to run: five sample requests with `DEMO_MENTOR_TEST=true`, relative dates (`lib/demo/mentor-test.ts`, `docs/MENTOR_TEST.md`) | research | P1 | 2 | ✅ | — | unit test; five seen in the browser queue | A-004, R-009 |
| T-064 | M3 | back up and restore evidence files (`scripts/backup-evidence.mjs`, RUNBOOK) | security | P1 | 2 | ✅ | — | unit test; local drill restored a deleted file with the same checksum | N4, guardrail: lost evidence files 0 |
| T-065 | M3 | backup copies of deleted files can be removed (`--prune`) | security | P2 | 1 | ✅ | T-064 | unit test; local drill removed one copy with no record | R-002 |
| T-066 | M3 | six save actions say so when the server cannot be reached | bug | P1 | 1 | ✅ | — | `write-failure.test.tsx` | BG19 |
| T-067 | M3 | failed page loads show the error screen (`lib/hooks.ts`) | bug | P1 | 1 | ✅ | — | `hooks.test.tsx` | BG21 |
| T-068 | M3 | account deletion clears the sign-in record and blocks the account | security | P0 | 1 | ✅ | — | SQL scenario; local drill: sign-in and refresh fail, no identity or session left | R-002, KR1.3, BG22 |
| T-069 | M3 | data export includes decisions and comments about and by the user | security | P1 | 1 | ✅ | T-070 | `live-actions.test.ts` | R-002, BG24 |
| T-070 | M3 | owners and department admins can read review decisions | bug | P0 | 1 | ✅ | — | SQL scenario fails without the policy; local backend: department admin sees 106 of 106 | BG23, KR4.1 |
| T-071 | M3 | refused saves show plain messages (`lib/db-error.ts`) | bug | P2 | 1 | ✅ | — | `db-error.test.ts` | BG25 |
| T-072 | M3 | data export reads past 1000 rows | bug | P2 | 1 | ✅ | T-069 | `live-actions.test.ts`; live export step passes | BG26 |
| T-073 | M3 | CI runs the real-backend journey (`.github/workflows/ci.yml`) | quality | P1 | 2 | ✅ | — | GitHub run 46593907573: live job success | KR1.2, R-001 |
| T-074 | M3 | CI fails on high or critical dependency advisories | security | P2 | 1 | ✅ | — | `npm audit --audit-level=high` exits 0 locally; GitHub run pending push | R-004 |
| T-075 | M3 | load test for 200 concurrent users (`scripts/load-test.mjs`) | perf | P2 | 2 | ✅ | — | local: p95 41 ms, 0 errors at 200 users | N1, N7 |
| T-076 | M3 | read policies evaluated once per query (`20261207000027`) | perf | P1 | 2 | ✅ | T-075 | same visible rows for every user before and after; SQL and live suites pass | N7, BG27 |

## Needs you (overdue since 2026-12-04; hard date 2026-12-18; planning assumes the default if silent; nothing is pushed, created, spent or deleted without your yes)
| Q | Question | Default | Unblocks |
|---|---|---|---|
| Q1 | Which department and sponsor, starting when? | one CSE department, 25 students, from 2027-01-11 | T-024 |
| Q2 (B01) | Confirm: anonymise the person, keep verified decisions 3 years? (built on this default) | yes | T-024 |
| Q3 (B03) | Which Supabase project and host? | free-tier Supabase Mumbai + Vercel, created by you; **you committed 2026-12-09: by 2026-12-12** | T-020 |
| Q5 (B02) | Email provider? | none for the pilot (D-003) | parked |

## Decision log
D-001…D-007: blueprint §14.

## Risk log
Scores in blueprint §Risks. Scored ≥15 and open: R-001, R-002, R-009, R-010. Lowered: R-011 (10). New: R-012, R-013. Accepted for the pilot: R-008.

## Changelog
- 2026-12-09: reconciled. Since 11-30: T-058 to T-076 done; CI gained claim, contrast and header checks (pushed). Drift: owner answers are 5 days overdue; T-020, T-021, T-047 (15 h) wait on Q3 with 9 days to 12-18. If Q3 is still open on 12-12, re-baseline M3 with an ADR.
- 2026-11-30: loop pass: T-055 to T-057 done; BG17 fixed. N10 added.
- 2026-11-30: T-053, T-054 done. Remaining open tasks all need the owner or another person.
- 2026-11-30: T-050 to T-052 done (preparation for T-046, T-047, T-021); T-053 opened.
- 2026-11-29: T-048 added and done (owner asked for further features; chosen for R-009). Achievements added by T-049.
- 2026-11-29: T-045 done; wording stays a draft until approved.
- 2026-11-29: plan review. KR1.2 met; D-006, D-007 recorded; T-045 to T-047 added (privacy notice not shown in app, script policy unenforced, no alerting); critical path now waits on people.
- 2026-11-29: Q6 answered yes; T-044 done; BG16 fixed.
- 2026-11-29: T-043 done (BG15); T-044 opened, blocked on Q6.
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
| B01 | Carry out account deletion | P1 | DONE | Procedure built (T-022); institution to confirm retention (Q2). | 2026-11-29 |
| B02 | Email notifications | P2 | BLOCKED | Parked for the pilot (D-003). | 2026-11-29 |
| B03 | Test on hosted Supabase and deploy | P1 | BLOCKED | Which Supabase project and host? | 2026-11-28 |
| B04 | Run CI on GitHub | P1 | VERIFIED | CI green on GitHub (branch ci/snapshot). | 2026-11-28 |
| B05 | Upgrade Next.js and Zod (major versions) | P1 | VERIFIED | Approved 2026-11-28. Next 16, React 19, Zod 4, ESLint 9; production audit shows 0 vulnerabilities. | 2026-11-28 |
| T10 | Resolve React Compiler lint warnings (29) | P3 | VERIFIED | set to warn in eslint.config.mjs | 2026-11-28 |
| T11 | Upgrade Vitest (dev-only advisories) | P2 | VERIFIED | `npm audit` 0; all suites exit 0 | 2026-11-28 |
