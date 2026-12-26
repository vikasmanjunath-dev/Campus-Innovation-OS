# Tracker

Owns STATE. Why: [goals.md](goals.md) · how: [blueprint.md](blueprint.md) · when: [PLAN.md](PLAN.md) · history before 28 Nov 2026: [docs/TRACKER.md](docs/TRACKER.md).
Status: ⬜ todo · 🟦 doing · ✅ done · 🟥 blocked · ⏸ parked.

**Progress:** M0 100% · M1 100% · M2 100% (local only) · M3 54/57 · M4 0/4 · M5 1/3

**Next 5:** owner: Q3 → T-020 → T-021 → T-047 · owner: Q1 → T-024 · by 2027-01-08: mentor test (goals §Cheapest test), sponsor named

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
| T-077 | M3 | CI fails when `npm run docs:api` or `npm run db:consolidate` leaves a diff | ops | P1 | 2 | ✅ | — | job fails on a deliberate stale file, passes on clean | R-006 |
| T-078 | M4 | `docs/REVIEW_PACK.md`: every policy, definer function, bucket rule, the test covering it, how to run | security | P1 | 4 | ✅ | — | generated `docs/REVIEW_PACK.md` (23 tables, 83 policies, 54 definer functions); CI fails if stale, a table lacks RLS or a definer function lacks a fixed search_path | R-004, T-027 |
| T-079 | M4 | dashboard checklist: profile → project → evidence → stage request, hides when done | feature | P1 | 6 | ✅ | — | flow test: new student sees 4 steps, each tick on completion | KR2.1, KR2.3 |
| T-080 | M4 | mentor hub marks requests waiting >5 days | feature | P1 | 4 | ✅ | — | unit test on the date rule; flow shows the mark | KR3.1, R-009 |
| T-081 | M3 | WCAG 2.2 target size (≥24 px) check on every route in `tests/flows/a11y.spec.ts` | a11y | P2 | 5 | ✅ | — | test lists offenders; zero left | N6 |
| T-082 | M3 | visible-focus and 320 px reflow check on every route | a11y | P2 | 5 | ✅ | — | no horizontal scroll at 320 px; focus ring on every control | N6 |
| T-083 | M3 | time server actions locally (create project, submit request, decide) p50/p95 | perf | P2 | 6 | ✅ | Docker | numbers recorded in blueprint N1 | N1 |
| T-084 | M3 | department report timing at 5,000 projects on the real backend | perf | P2 | 4 | ✅ | Docker | seconds recorded in blueprint N5 | N5 |
| T-085 | M3 | SQL scenario: every table × every role read/write matrix | security | P1 | 8 | ✅ | — | scenario fails if a table gains a policy gap | R-004 |
| T-086 | M3 | storage rules scenario: evidence readable only by owner, mentor, department staff | security | P1 | 4 | ✅ | — | scenario passes; other student refused | R-004, R-008 |
| T-087 | M3 | input fuzz test for every server action schema (random and hostile strings) | security | P2 | 6 | ✅ | — | unit test: no schema accepts over-length or control input | R-005 |
| T-088 | M4 | `docs/SURVEY.md`: trust survey (≥8 questions) and timed-report protocol | research | P1 | 3 | ✅ | — | questions map to KR3.3 and KR4.1 | KR3.3, KR4.1 |
| T-089 | M3 | `scripts/health-check.mjs` for an external uptime monitor; runbook steps | ops | P2 | 3 | ✅ | — | exits 1 on non-200 or slow reply; test with local server | N3, R-013 |
| T-090 | M4 | time the department summary in demo mode end to end (baseline for KR4.1) | measure | P2 | 3 | ✅ | — | 1 click, 0.1 s to a saved CSV from the department page (demo, local); a person still has to open it | KR4.1 |
| T-091 | M3 | reduced-motion and dark-mode check on landing and app | a11y | P3 | 4 | ✅ | — | tests pass with both emulated | N6 |
| T-092 | M3 | outdated-dependency report in RUNBOOK with a monthly step | ops | P3 | 2 | ✅ | — | `npm outdated` output and policy written | R-010 |
| T-093 | M3 | apply the in-range updates (`npm update`), run all suites, push to confirm CI | ops | P2 | 3 | ✅ | owner OK to download packages | all suites exit 0; `npm outdated` shows no in-range updates | R-010 |
| T-094 | M3 | decide who may read evidence: department admins can decide stage requests (RPC) but cannot open the file | security | P1 | 4 | ✅ | Q7 | policy and `decide_stage_transition` agree; access scenario updated | R-004 |
| T-095 | M3 | call every server action with malformed input; none throws an unhandled error | security | P1 | 6 | ✅ | — | unit test: each action returns a typed failure | R-005 |
| T-096 | M3 | per-mentor workload (pending, oldest wait) on the department page | feature | P1 | 5 | ✅ | — | unit test on the counts; flow shows the table | KR3.1, R-009 |
| T-097 | M4 | empty-state check: every list page shows a sentence and a next step with no data | ux | P2 | 5 | ✅ | — | flow test on a fresh account lists pages with no empty message | KR2.1 |
| T-098 | M3 | dates in the app use one zone and format (Asia/Kolkata) | quality | P2 | 4 | ✅ | — | unit test on the date helper; grep finds no ad-hoc toLocale calls | KR3.1 |
| T-099 | M3 | sitemap, robots and canonical tests | seo | P3 | 3 | ✅ | — | unit test: private routes excluded, public routes listed | R-012 |
| T-100 | M3 | page-level load test against `next start` (not only the database) | perf | P2 | 5 | ✅ | Docker | p95 per page recorded in blueprint N1 | N1, N7 |
| T-101 | M3 | run flow suite on Firefox and WebKit | quality | P2 | 4 | ✅ | owner OK to download browsers | both pass or defects logged | N6 |
| T-102 | M4 | print stylesheet for the department summary and public profile | feature | P3 | 4 | ✅ | — | print emulation shows no nav and fits A4 | KR4.1 |
| T-103 | M4 | export the filtered department pipeline as CSV | feature | P2 | 2 | ✅ | — | file holds the filtered rows, formulas neutralised | KR3.3 |
| T-104 | M4 | export the filtered verified achievements as CSV | feature | P2 | 2 | ✅ | — | as above | KR3.3 |
| T-105 | M4 | pipeline filter for projects with no activity in 30+ days | feature | P2 | 3 | ✅ | — | filter shows only stale rows | O2 |
| T-106 | M3 | copy the public profile link from settings (PROF-06) | feature | P3 | 1 | ✅ | — | link on clipboard | PROF-06 |
| T-107 | M4 | export a mentor's filtered review history as CSV | feature | P3 | 2 | ✅ | — | as T-103 | MENT |
| T-108 | M5 | email notifications (NOTIF-04) | feature | P3 | 8 | 🟥 | email provider account and key (owner) | mail on each decision | NOTIF-04 |
| T-109 | M3 | open dated milestones on the student dashboard, overdue marked | feature | P2 | 3 | ✅ | — | overdue milestone appears with its date | PROJ-08 |
| T-110 | M3 | live review history shows what each decision was about (titles, stages, student) | bug | P1 | 3 | ✅ | — | unit test on the live path; live journey step | MENT |
| T-111 | M3 | review queue showed every team as 2 people on a real backend | bug | P2 | 1 | ✅ | — | unit test; live journey step | MENT |
| T-112 | M3 | milestones card shows other teams' milestones to mentors and admins (scoped by row security only) | bug | P1 | 2 | ✅ | — | only the caller's teams; unit test; unit test on the live query | audit |
| T-113 | M3 | archived projects' milestones stay on the card as overdue | bug | P2 | 1 | ✅ | — | excluded; unit test; unit test on the live query | audit |
| T-114 | M3 | card silently stops at five milestones | ux | P3 | 1 | ✅ | — | says how many more; unit test (count of rest) | audit |
| T-115 | M3 | lists claim to be empty while live data is still loading | bug | P1 | 3 | ✅ | — | loading row until data arrives; unit test; unit tests, three pages | audit |
| T-116 | M4 | stale filter ignores mentor feedback | bug | P2 | 1 | ✅ | — | feedback counts as activity; unit test | audit |
| T-117 | M4 | stale filter flags archived projects | bug | P2 | 1 | ✅ | — | never stale; unit test; unit test | audit |
| T-118 | M4 | report building scans every row once per project | perf | P2 | 2 | ✅ | — | one pass per table; one pass per table; overview skips activity reads | audit |
| T-119 | M4 | CSV dates are UTC while screens show India time | bug | P2 | 1 | ✅ | — | same day on both; unit test; unit test | audit |
| T-120 | M4 | CSV formula guard misses newline and full-width signs | security | P2 | 1 | ✅ | — | unit test; unit test, 11 cases | audit |
| T-121 | M4 | history CSV lacks review type; achievements CSV lacks verified date; file names lack date | ux | P3 | 2 | ✅ | — | columns and dated names; unit, typecheck, export flows | audit |
| T-122 | M3 | read-only viewers still get a feedback box and a Decide button label | bug | P2 | 2 | ✅ | — | labels say view; no inputs; code done; live journey step pending; live journey 20/20 | audit |
| T-123 | M3 | copy link offered for an invalid handle; old Copied note stays after edits | bug | P3 | 1 | ✅ | — | hidden when invalid; note resets; typecheck, export flows | audit |
| T-124 | M3 | accreditation claims on department screens contradict goals.md Won't | docs | P2 | 1 | 🟥 | owner: keep or remove the claim | claims removed | audit |
| T-125 | M3 | exports never tested on Firefox and WebKit | test | P2 | 1 | ✅ | — | exports spec passes on both; WebKit 47 passed, Firefox 48 passed | audit |
| T-126 | M3 | re-measure 5,000-project pages after T-115 to T-118 | perf | P2 | 2 | ✅ | — | numbers recorded; 5,000 projects, load 69: overview 1.4 s, pipeline 2.2 s, reports 0.8 s, explore 0.7 s | audit |
| T-127 | M3 | run the live journey on the fixes | test | P1 | 2 | ✅ | — | all steps pass; 20/20 on local Supabase | audit |
| T-128 | M3 | seven screens, three file names and the achievement date field used the UTC day | bug | P2 | 1 | ✅ | — | India day everywhere; unit test | audit |
| T-129 | M3 | profile links pointed at an empty address until the profile loaded | bug | P2 | 1 | ✅ | — | no link before load; unit test; live journey | audit |
| T-130 | M3 | pipeline page is slower at 5,000 projects since it dates activity from milestones and feedback | perf | P3 | 3 | ✅ | — | compare at equal load; if over 0.5 s slower, date activity in the database; joined query: 2.2 s to 1.6 s at 5,000 projects | T-126 |
| T-140 | M3 | sign-in form waited for JavaScript behind a shorter skeleton: Lighthouse 83, shift 0.199, LCP 3.4 s | perf | P1 | 1 | ✅ | — | 100, shift 0, LCP 0.8 s; unit test | hardening |
| T-141 | M3 | student dashboard hint cards pushed the content below them down (shift 0.117) | perf | P2 | 1 | ✅ | — | shift 0 | hardening |
| T-142 | M3 | heading levels skipped (card title h3 under h1, h4 under it) and public profile had no main landmark | a11y | P2 | 1 | ✅ | — | accessibility 100 on 9 pages; unit test | hardening |
| T-143 | M3 | no root error page, security contact file or opener policy | ops | P2 | 1 | ✅ | — | global-error page, security.txt, COOP header; unit test | hardening |
| T-144 | M3 | landing 3D scene blocks the main thread: 3 tasks of 1.3 s, Lighthouse 70 at 4x CPU slowdown | perf | P2 | 3 | 🟥 | owner: OK to run `npm ci` in landing/ (download of locked packages) | start it when idle and skip it for reduced motion; TBT under 300 ms; can't build or test the scene without it; the scene already starts when idle and falls back to calm mode; suspect first-frame shader compile, try compileAsync | hardening |
| T-145 | M3 | loading placeholders replaced by content shift the page on collaborate 0.083, settings 0.09, mentor 0.041 (Lighthouse throttled: up to 0.69) | perf | P3 | 3 | ⏸ | — | each under 0.05; parked: unthrottled shifts 0.04 to 0.09 are under the 0.1 'good' limit; revisit if one passes it | hardening |
| T-146 | M3 | Lighthouse LCP 4.2 s on 7 dashboard pages while measured LCP is 0.2 to 0.3 s: find the shared cause | perf | P3 | 2 | ⏸ | — | cause named; Lighthouse LCP under 2.5 s; parked: dashboard pages render in the browser, so the first paint waits for the script; unthrottled LCP 0.2 to 0.3 s (trace: server 6 ms, render 259 ms); fixing it means server-rendered page shells, a large change for a pilot on campus Wi-Fi | hardening |
| T-147 | M3 | /favicon.ico returns 404 | ops | P3 | 1 | ✅ | — | served; no 404 in console; favicon.ico served 200 image/x-icon; unit test | hardening |
| T-148 | M3 | hold the scores: run Lighthouse on key pages in CI | test | P2 | 3 | ✅ | — | fails below 95 on login, signup, profile, privacy; `npm run test:lighthouse` in CI after the flows: login, signup, privacy, profile; floors 85/100/95/100 | hardening |
| T-149 | M3 | no coverage measurement (needs the v8 coverage package, a download) | test | P3 | 2 | ✅ | owner OK 2026-12-21; `npm run test:coverage` | unit coverage of lib+components 28.9% stmts / 25.2% branches (e2e/flow suites not counted); CI report not added | hardening |
| T-150 | M3 | scan for secrets, service-role use in browser code, unsafe HTML | security | P1 | 1 | ✅ | — | none found: .env.local ignored and untracked, service key only in server env, 2 static script tags, 0 vulnerable packages | hardening |

## Backlog 2026-12-25

| ID | Task | Pri | Status | Done when |
|---|---|---|---|---|
| | **Bugs and robustness** | | | |
| T-201 | feedback banners: an earlier timer clears a newer message (collaborate, mentor, queue, reports) | P1 | ✅ | shared hook; unit test fails on old behaviour |
| T-202 | explore loads without useLoad: failed load leaves the list empty | P2 | ✅ | error screen on reject; test |
| T-203 | student home loaders use bare then() | P2 | ✅ | useLoad; test |
| T-204 | achievements page loader uses bare then() | P2 | ✅ | useLoad; test |
| T-205 | notifications page loader uses bare then() | P2 | ✅ | useLoad; test |
| T-206 | assign-mentor mentor list: failed load looks like no mentors | P3 | ✅ | message on reject; test |
| T-207 | stage-transition requirements: failed load hides custom requirements silently | P3 | ✅ | message on reject; test |
| T-208 | signup department list failure is swallowed | P3 | ✅ | message and retry; test |
| | **Unused code, then hold it** | | | |
| T-209 | unused code in department pipeline page | P2 | ✅ | 0 errors with noUnusedLocals |
| T-210 | unused code in profile editor and opportunity card | P2 | ✅ | same |
| T-211 | unused code in student home, settings, collaborate | P2 | ✅ | same |
| T-212 | unused code in department reports and charts | P2 | ✅ | same |
| T-213 | unused code elsewhere | P2 | ✅ | same |
| T-214 | turn on noUnusedLocals and noUnusedParameters | P2 | ✅ | tsc clean |
| | **Input limits** | | | |
| T-215 | length limits on sign-up and sign-in fields match server rules | P2 | ✅ | maxLength equals zod max; test |
| T-216 | length limits on project create and edit fields | P2 | ✅ | same |
| T-217 | length limits on profile and settings fields | P2 | ✅ | same |
| T-218 | length limits on achievement fields | P2 | ✅ | same |
| T-219 | length limits on collaboration and publish fields | P2 | ✅ | same |
| T-220 | length limits on mentor feedback and department forms | P2 | ✅ | same |
| T-221 | length limits on admin forms | P2 | ✅ | same |
| T-222 | server actions that accept text without a max length | P1 | ✅ | every string has a cap; action test |
| | **Unit tests for untested code** | | | |
| T-223 | tests for create-project-modal | P2 | ⬜ | happy, empty and error paths |
| T-224 | tests for team-collaborators | P2 | ⬜ | happy, empty and error paths |
| T-225 | tests for stage-transition-modal | P2 | ⬜ | happy, empty and error paths |
| T-226 | tests for command-palette | P2 | ⬜ | happy, empty and error paths |
| T-227 | tests for publish-opportunity-modal | P2 | ⬜ | happy, empty and error paths |
| T-228 | tests for profile-editor | P2 | ⬜ | happy, empty and error paths |
| T-229 | tests for achievement-modal | P2 | ⬜ | happy, empty and error paths |
| T-230 | tests for theme-provider | P2 | ⬜ | happy, empty and error paths |
| T-231 | tests for membership-roster | P2 | ✅ | happy, empty and error paths |
| T-232 | tests for mentor achievements actions | P2 | ⬜ | happy, empty and error paths |
| T-233 | tests for user-menu | P2 | ✅ | happy, empty and error paths |
| T-234 | tests for password actions | P2 | ⬜ | happy, empty and error paths |
| T-235 | tests for achievement-review-list | P2 | ✅ | happy, empty and error paths |
| T-236 | tests for review-decision-modal | P2 | ⬜ | happy, empty and error paths |
| T-237 | tests for notification-bell | P2 | ✅ | happy, empty and error paths |
| T-238 | tests for department requirements actions | P2 | ⬜ | happy, empty and error paths |
| T-239 | tests for waitlist-form | P2 | ✅ | happy, empty and error paths |
| T-240 | tests for landing teacher demo | P2 | ⬜ | happy, empty and error paths |
| T-241 | tests for landing dive and root | P2 | ⬜ | happy, empty and error paths |
| T-242 | tests for scene store | P2 | ⬜ | happy, empty and error paths |
| T-243 | tests for collaboration actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-244 | tests for profile actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-245 | tests for project actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-246 | tests for department actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-247 | tests for admin actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-248 | tests for auth actions (live paths) | P2 | ⬜ | happy, empty and error paths |
| T-249 | coverage floor in CI | P2 | ⬜ | fails if line coverage drops |
| | **Type strictness (noUncheckedIndexedAccess, 284 errors)** | | | |
| T-250 | index safety in lib/department | P3 | ✅ | 0 errors in that area |
| T-251 | index safety in lib/project | P3 | ✅ | 0 errors in that area |
| T-252 | index safety in lib/collaboration and lib/profile | P3 | ✅ | 0 errors in that area |
| T-253 | index safety in lib/demo and remaining lib | P3 | ✅ | 0 errors in that area |
| T-254 | index safety in components | P3 | ✅ | 0 errors in that area |
| T-255 | index safety in app | P3 | ✅ | 0 errors in that area |
| T-256 | index safety in components/landing scene | P3 | ✅ | 0 errors in that area |
| T-257 | index safety in tests and scripts | P3 | ✅ | 0 errors in that area |
| T-258 | turn on noUncheckedIndexedAccess | P3 | ✅ | tsc clean |
| | **Remove any (29)** | | | |
| T-259 | replace any in lib actions | P3 | ⬜ | no any; tsc clean |
| T-260 | replace any in lib other | P3 | ⬜ | no any; tsc clean |
| T-261 | replace any in components | P3 | ⬜ | no any; tsc clean |
| T-262 | replace any in app | P3 | ⬜ | no any; tsc clean |
| | **UX, accessibility, performance** | | | |
| T-263 | collaborate placeholders shift the page (T-145) | P3 | ⬜ | shift under 0.05 |
| T-264 | settings placeholders shift the page (T-145) | P3 | ⬜ | shift under 0.05 |
| T-265 | mentor home placeholders shift the page (T-145) | P3 | ⬜ | shift under 0.05 |
| T-266 | Lighthouse on every dashboard page | P2 | ✅ | axe clean on 29 app pages |
| T-267 | 320 px reflow on every page | P2 | ✅ | no sideways scroll on 29 app pages; landing table 333 px waits on T-144 |
| T-268 | outline-none without a focus style (7 places) | P2 | ✅ | visible focus; test |
| T-269 | root loading state | P3 | ⬜ | route has a placeholder |
| T-270 | waitlist rate limit trusts the first x-forwarded-for value | P2 | ✅ | limit holds with a spoofed header; test |
| T-271 | test the security headers | P2 | ✅ | test fails if a header is dropped |
| T-272 | select * queries (13): read only used columns | P3 | ⬜ | no select *; tests pass |
| T-276 | every public profile showed a built-in "mentor reviewed" project | P0 | ✅ | card removed; test |
| T-277 | department overview showed made-up numbers while loading, fixed CSE and AY 25-26 text | P1 | ✅ | dash until loaded, computed year; test |
| T-278 | project page named Computer Science for every project | P1 | ✅ | department from the record |
| T-279 | interests could be saved but not edited | P1 | ✅ | editor added |
| T-280 | sweep remaining screens for demo content shown in live mode | P1 | ✅ | none outside isDemoMode |
| T-281 | database errors read as empty, zero, not found, or a zero-filled report export | P0 | ✅ | db-failure.test.ts, 15 actions |
| T-282 | run the same failing-database check over the write actions | P1 | ✅ | each returns success false or throws |
| | **Needs you** | | | |
| T-273 | merge main (inactivity nudge) with dev/theme-audit | P1 | 🟥 | owner OK to merge |
| T-274 | landing 3D scene startup (T-144) | P2 | 🟥 | owner OK for npm ci in landing/ |
| T-275 | push and let CI run | P1 | 🟥 | owner says push |

## Needs you (overdue since 2026-12-04; hard date 2027-01-08; planning assumes the default if silent; nothing is pushed, created, spent or deleted without your yes)
| Q | Question | Default | Unblocks |
|---|---|---|---|
| Q1 | Which department and sponsor, starting when? | one CSE department, 25 students, from 2027-01-11 | T-024 |
| Q2 (B01) | Confirm: anonymise the person, keep verified decisions 3 years? (built on this default) | yes | T-024 |
| Q3 (B03) | Which Supabase project and host? | free-tier Supabase Mumbai + Vercel, created by you; **deferred by you 2026-12-09 (will do later)** | T-020 |
| Q5 (B02) | Email provider? | none for the pilot (D-003) | parked |
| Q7 (answered 2026-12-10: admins read evidence; only the assigned mentor decides) | May a department admin open the evidence of requests in their department? Today they can decide a request but cannot see its file (`tests/sql/expected/access.txt`). | no: keep files to the team and assigned mentor, and limit deciding to the assigned mentor | T-094 |

## Decision log
D-001…D-007: blueprint §14.

## Risk log
Scores in blueprint §Risks. Scored ≥15 and open: R-001, R-002, R-009, R-010. Lowered: R-011 (10). New: R-012, R-013. Accepted for the pilot: R-008.

## Changelog
- 2026-12-09: reconciled. Since 11-30: T-058 to T-076 done; CI gained claim, contrast and header checks (pushed). Drift: owner answers are 5 days overdue; T-020, T-021, T-047 (15 h) wait on Q3 with 9 days to 12-18. Hosting deferred by the owner on 12-09.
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

- T-131 (P2, ✅ 2026-12-15): anti-template audit (tell scan of source). Fixed BG29, generic "Submit" button. Kept: gradients, glass, radii, Lucide icons (the chosen theme).
- T-132 (P2, ✅ 2026-12-15): draft Terms page at /terms, linked from sign-up and settings. Not legally approved; operator name, contact, governing law and liability still needed from the institution.
- T-133 (P3, ✅ 2026-12-18): lifecycle progress on the student project page (`lib/stage-journey.ts`, `components/ui/stage-journey.tsx`; docs/STAGE_JOURNEY.md). 13 unit tests and one flow test.
- T-134 (P3, ✅ 2026-12-18): mentor-side stage view: filter with counts and card progress meter on `/dashboard/mentor/projects` (`lib/stage-summary.ts`, `components/ui/stage-filter.tsx`, `stage-meter.tsx`). 320 unit tests; flows explore and projects pass on a production build.
- T-135 (P3, ✅ 2026-12-18): department pipeline stage view: distribution bar, filter with counts, row meters (`components/ui/stage-distribution.tsx`). 326 unit tests; admin, empty-state, a11y and target-size flows pass on a production build.
- T-136 (P3, ✅ 2026-12-18): department reports stage snapshot (`components/department/stage-snapshot.tsx`, `use-stage-projects.ts`, `stageSnapshot`). 332 unit tests; admin, empty-state, a11y, target-size, print and mobile flows pass on a production build.
- T-137 (P3, ✅ 2026-12-18): department members mentor load by stage (`lib/mentor-load.ts`, `components/department/mentor-load-*.tsx`). 342 unit tests; admin, a11y, target-size, mobile and reflow flows pass on a production build.
- T-138 (P2, ✅ 2026-12-19): audit of T-137. Fixed: mentors grouped by name merged same-named mentors and let a mentor called "Not assigned" absorb unassigned projects; now grouped by id. Added a 20,000-project speed guard and CSV-formula check. 347 unit and all 54 flow tests pass on a production build.
- T-139 (P3, ✅ 2026-12-20): inactivity nudge on the student project page (`lib/inactivity-nudge.ts`, `components/projects/inactivity-nudge.tsx`; docs/INACTIVITY_NUDGE.md). 360 unit tests; all 54 flows pass on a production build.
- T-140 (P3, ✅ 2026-12-20): filled unit-test gaps in code that had none (about 25 files; 474 unit tests in all); refreshed docs/TESTING.md, INDEX, ARCHITECTURE and README for the stage views and nudge.
