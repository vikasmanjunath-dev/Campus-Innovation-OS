# TASK_QUEUE

Version: 1.0 | Status: Live | Owner: Manjunath | Classification: internal
Current as of: dfe8577, 2026-12-25

Question answered: what is left, in order, and how far did it get? Status: DONE, OPEN, HUMAN.

**Resumed 2026-12-25** in the `dev/docs-suite` worktree.

## A. Repair the suite after the Dec 20-21 changes
| # | Task | Status |
| --- | --- | --- |
| 1 | Point docs/README links at root TRACKER/PLAN/blueprint | DONE |
| 2 | Record in DECISIONS that OQ-01 was reversed (root owns the three files) | DONE |
| 3 | Restamp STATE at dfe8577 | OPEN |
| 4 | Add the coverage baseline to STATE (T-149) | DONE |
| 5 | Fix TRACEABILITY's link to blueprint | DONE |
| 6 | Point the checker --defs at root TRACKER/PLAN/blueprint | DONE |
| 7 | Require headers only in documents that adopted them | DONE |
| 8 | Update the CI docs_check command so it passes | DONE |
| 9 | Bring DOC_MAP globs up to date (components, lib) | DONE |
| 10 | Reach 0 checker errors | DONE |

## B. Verification runs (record command, result, date in STATE)
| # | Task | Status |
| --- | --- | --- |
| 11 | npm run typecheck | DONE |
| 12 | npm run lint | DONE |
| 13 | npm test | DONE |
| 14 | npm run test:coverage | DONE |
| 15 | npm run test:contrast | DONE |
| 16 | npm run test:claims | DONE |
| 17 | npm run test:sql | DONE |
| 18 | npm run build | DONE |
| 19 | npm audit --audit-level=high | FAILED: parse5 via jsdom (dev only) |
| 20 | npm run test:e2e | DONE: 121 passed |
| 21 | npm run test:flows | DONE: 49 passed |
| 22 | Generated files match sources (docs:api, db:consolidate, docs:review) | DONE |

## C. Counts and env
| # | Task | Status |
| --- | --- | --- |
| 23 | Count RLS policies in the consolidated schema | DONE |
| 24 | Count definer functions | DONE |
| 25 | Count storage buckets | DONE |
| 26 | Count server-action files and exported actions | DONE |
| 27 | Write ENV registry: every variable, reader, default, effect | DONE |
| 28 | Flag env variables read by code but missing from .env.example | DONE |
| 29 | Flag documented variables that no code reads | DONE |
| 30 | Add counts to STATE | DONE |

## D. Traceability
| # | Task | Status |
| --- | --- | --- |
| 31 | List every test title | DONE |
| 32 | Map AUTH-01..06 to tests | DONE |
| 33 | Map PROF-01..06 | DONE |
| 34 | Map ACH-01..05 | DONE |
| 35 | Map PROJ-01..09 | DONE |
| 36 | Map MENT-01..05 | DONE |
| 37 | Map DASH-01..07 | DONE |
| 38 | Map NOTIF-01..04 | DONE |
| 39 | Map ADMIN-01..04 | DONE |
| 40 | Put requirement IDs in matching test titles | OPEN |
| 41 | List requirement IDs with no test | DONE |
| 42 | Rerun tests after retitling | OPEN |

## E. Claims register
| # | Task | Status |
| --- | --- | --- |
| 43 | Date and command on the coverage claim | OPEN |
| 44 | Date and source on the landing LCP claim | OPEN |
| 45 | Date and source on the capacity claim | OPEN |
| 46 | Date and source on the department report claim | OPEN |
| 47 | Add demo-mode claim | OPEN |
| 48 | Add backup/restore claim | OPEN |
| 49 | Add dependency-vulnerability claim | OPEN |
| 50 | Add CI claim (which run, which commit) | OPEN |

## F. Missing suite documents
| # | Task | Status |
| --- | --- | --- |
| 51 | KNOWN_LIMITS | DONE |
| 52 | RELEASE: demo script and release checklist | DONE |
| 53 | ONBOARDING: first day to first change | DONE |
| 54 | THREAT_MODEL | DONE |
| 55 | LICENCES register from package-lock | DONE |
| 56 | OBSERVABILITY: what is measured today | DONE |
| 57 | INCIDENTS: severity, restore steps | DONE |
| 58 | SHIP_READINESS: P0/P1/P2 blockers | DONE |
| 59 | USE_CASES with unhappy paths | DONE |
| 60 | Data inventory and retention | DONE |
| 61 | Accessibility statement (measured only) | DONE |
| 62 | TEST_STRATEGY levels and what is not tested | DONE |

## G. Drift sweep
| # | Task | Status |
| --- | --- | --- |
| 63 | README.md Node version and scripts vs package.json | OPEN |
| 64 | TESTING.md counts vs this run | OPEN |
| 65 | SECURITY.md statements vs code | OPEN |
| 66 | RUNBOOK.md commands exist | OPEN |
| 67 | ARCHITECTURE.md paths exist | OPEN |
| 68 | DATA_MODEL.md tables vs migrations | OPEN |
| 69 | API.md regenerated cleanly | OPEN |
| 70 | PILOT_ONBOARDING route paths exist | OPEN |
| 71 | UI_AUDIT vs Dec 21 UI refactor | OPEN |
| 72 | CHANGELOG has the Dec 20-21 commits | OPEN |
| 73 | LANDING.md commands exist | OPEN |
| 74 | Broken-link sweep | OPEN |
| 75 | Secret-pattern scan over docs and source | OPEN |

## H. Needs a human (cannot be done here)
| # | Task | Status |
| --- | --- | --- |
| 76 | OQ-02 quality bar | HUMAN |
| 77 | Q1 department and sponsor | HUMAN |
| 78 | Q2 retention confirmation | HUMAN |
| 79 | Q3 hosting accounts | HUMAN |
| 80 | Mentor test with two mentors (A-004) | HUMAN |
| 81 | Second-person permission review (T-027) | HUMAN |
| 82 | Legal approval of privacy and terms | HUMAN |
| 83 | Restore drill on hosted data (T-021) | HUMAN |
| 84 | Hosted load test | HUMAN |
| 85 | Assistive-technology audit | HUMAN |
| 86 | Field performance data | HUMAN |
| 87 | Commit and push approval | HUMAN |

## I. Follow-ups found on 2026-12-25
| # | Task | Status |
| --- | --- | --- |
| 88 | Add SQL assertion: stage decision notifies the student (NOTIF-01) | OPEN |
| 89 | Add SQL assertion: stage request notifies the mentor (NOTIF-02) | OPEN |
| 90 | Add SQL assertion: reviewer and timestamp stored on a decision (ACH-04) | OPEN |
| 91 | Assert unverified items are labelled on the public profile (PROF-05) | OPEN |
| 92 | Test that mentor queue lists only assigned projects (MENT-01) | OPEN |
| 93 | Test the mentor queue filter (MENT-02) | OPEN |
| 94 | Test general project feedback (MENT-05) | OPEN |
| 95 | Test pending count and median turnaround values (DASH-05) | OPEN |
| 96 | Test date-range filter against seeded rows (DASH-04) | OPEN |
| 97 | Run test:live against local Supabase | OPEN |
| 98 | Fix parse5 advisory (needs approval to change a dependency) | OPEN |
| 99 | Merge dev/docs-suite into dev/theme-audit once the other session stops | OPEN |
| 100 | Restamp STATE after the merge | OPEN |
| 101 | Have CI run docs_check with --strict once warnings are zero | OPEN |
| 102 | Put requirement IDs into test titles | OPEN |
| 103 | Generate TRACEABILITY from those titles | OPEN |
| 104 | Add DOC_MAP staleness run to CI after commit | OPEN |
| 105 | Remove or mark stale docs/TRACKER.md and docs/PLAN.md (OQ-01) | OPEN |
| 106 | Archive MERGED_SITE and ANALYSIS_REPORT as history | OPEN |
| 107 | Add headers to older docs after owner agrees | OPEN |
| 108 | Record retention for waitlist, audit ids, logs and dumps | OPEN |
| 109 | Approve incident severity levels and on-call | OPEN |
| 110 | Decide virus scanning for uploads | OPEN |
| 111 | Schedule health check from a second machine | OPEN |
| 112 | Make dialogs-a11y stable under parallel load (4 failed once at default workers) | OPEN |

## J. Feature quality (2026-12-26)
| # | Task | Status |
| --- | --- | --- |
| 113 | Reject impossible achievement dates (2026-02-30) on the server | DONE (dev/docs-suite) |
| 114 | Reject achievement dates in the future (India time) | DONE (dev/docs-suite) |
| 115 | Reject impossible milestone dates and give a correct error | DONE (dev/docs-suite) |
| 116 | Trim required text so blank titles and descriptions are refused | DONE (dev/docs-suite) |
| 117 | Demo: a cancelled or answered invitation cannot be accepted | DONE (dev/docs-suite) |
| 118 | Demo: unknown invitation or application returns an error, not success | DONE (dev/docs-suite) |
| 119 | Demo: refuse a second application to the same opportunity | DONE (dev/docs-suite) |
| 120 | Demo: refuse applications to a closed opportunity | DONE (dev/docs-suite) |
| 121 | Demo: refuse stage requests on archived projects | DONE (dev/docs-suite) |
| 122 | Demo: unique ids for milestones, feedback, invitations | DONE (dev/docs-suite) |
| 123 | Profile update: refresh the old public address after a handle change | DONE (dev/docs-suite) |
| 124 | Remove dead demo fallback inside live public-profile read | DONE (dev/docs-suite) |
| 125 | Do not return raw storage errors from evidence links | DONE (dev/docs-suite) |
| 126 | Remove unused evidence-link action or cover it | OPEN |
| 127 | SQL assertion: decision notifies the student | OWNED by the quality session (dev/quality) |
| 128 | SQL assertion: stage request notifies the mentor | OWNED by the quality session (dev/quality) |
| 129 | Audit admin actions | OWNED by the quality session (dev/quality) |
| 130 | Audit department actions | OWNED by the quality session (dev/quality) |
| 131 | Audit auth and password actions | OPEN |
| 132 | Audit waitlist and API routes | OPEN |
| 133 | Audit upload helper and safe redirect | OPEN |
| 134 | Audit forms: submit buttons disabled while saving | OPEN |
| 135 | Audit dialogs: errors announced to screen readers | OPEN |
| 136 | Audit empty and error states per dashboard page | OPEN |
| 137 | Audit date displays use India time | DONE (dev/docs-suite) |
| 138 | Coverage floor in CI (T-249) | OPEN |
| 139 | Root loading state (T-269) | OPEN |
| 140 | Narrow select * queries (T-272) | OPEN |
| 141 | Layout shift on collaborate, settings, mentor home (T-263..265) | OPEN |
| 142 | Tests for dialogs without tests (T-223..T-230) | OPEN |
| 143 | Tests for live action paths (T-243..T-248) | OPEN |
| 144 | CHANGELOG entries for every fix | OPEN |
| 145 | BUGS.md rows for every fix | DONE (dev/docs-suite) |
| 146 | Restamp STATE and TASK_QUEUE after each batch | OPEN |

## Lanes (2026-12-27)

| Owner | Area |
| --- | --- |
| Theme session | `main`, merges, CI, theme tokens |
| Quality session | `dev/quality`: screen hardening, `lib/*/actions.ts`, `lib/validation` |
| Docs session | `dev/docs-suite`: `docs/`, API routes, auth callback, tests for unclaimed areas |

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created |
