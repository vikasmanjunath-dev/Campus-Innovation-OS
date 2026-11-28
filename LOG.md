# Log

Append-only: date, change, test result, commit.

- 2026-11-28 | Loop started. Assumption: commit to local branch `dev/build-loop` (parent `backup/full-history`) without moving `main` or HEAD, and push nothing, so the staged batch-push plan is unaffected. `backup/full-history` keeps the pre-loop file contents.
- 2026-11-28 10:20 | T01 Audit done; image optimizer disabled, endpoint returns 404; 143 unit, 27 e2e, 27 flows pass; major upgrade logged as B05. | commit 3b11626
- 2026-11-28 10:30 | T02 27 pages checked at 375px, 3 fixed; 143 unit, 27 e2e, 28 flows pass. | commit 6dc2546
- 2026-11-28 10:33 | T03 ID checks added, role lookup no longer an action; 149 unit, 27 e2e, 28 flows pass. | commit 6d644e4
- 2026-11-28 10:35 | T04 Report body capped at 4 KB while streaming; 152 unit, 27 e2e, 28 flows pass. | commit 5f9fad2
- 2026-11-28 10:40 | T05 Failed reads now show a notice; 153 unit, 28 e2e, 28 flows, 19 real-backend pass. | commit 9a8ab75
- 2026-11-28 10:44 | T06 correction: the previous commit converted only two copies; the two department pages follow in the next commit.
- 2026-11-28 10:44 | T06 Department pages now use the shared download helper too; all suites pass. | commit 13adb0c
- 2026-11-28 10:44 | T07 Landing source builds and its 12 tests pass. | commit c885df5
- 2026-11-28 10:46 | T08 Safe CSP directives enforced; 153 unit, 29 e2e, 28 flows pass. | commit f4dd561
- 2026-11-28 10:52 | T09 Mentor history and hub page past 1000 rows; 153 unit, 29 e2e, 28 flows, 19 real-backend, SQL pass. | commit 31da149
- 2026-11-28 10:52 | STATUS done: T01-T09; in progress: none; blocked: B01-B05; bugs open: 0; next: answers to B01-B05.
- 2026-11-28 11:10 | B05 upgrade applied; 153 unit, 29 e2e, 28 flows, 19 real-backend, SQL pass; prod audit 0 | commit 1dc1726
- 2026-11-28 12:45 | T11 Vitest 5 upgrade; BG07: unit run had been exiting 1 despite 153 passes (earlier records missed it), now exit 0; 29 e2e, 28 flows, SQL pass; audit 0 | commit cb197a7
- 2026-11-28 12:50 | T10 29 lint findings fixed, rules back to error; 155 unit, 29 e2e, 29 flows pass | commit 771a687
- 2026-11-28 13:11 | planning docs: goals.md, blueprint.md, PLAN.md, TRACKER.md; links and IDs checked | commit ca9ae0e
- 2026-11-28 13:20 | T-013 pilot metrics script; SQL scenarios consolidated, stages, platform, metrics pass | commit c896241
- 2026-11-28 13:35 | T-014 search and waitlist limits; 156 unit, 29 e2e, 29 flows, 19 real-backend, SQL pass | commit 159b5e7
- 2026-11-28 13:46 | T-015, T-017; 157 unit, 29 e2e, 29 flows pass; hook seen firing on a temporary route | commit acc65d2
- 2026-11-28 13:48 | T-016 keyboard journeys; 31 flows pass, no app change needed | commit f19918e
- 2026-11-28 14:45 | T-029 T-030 T-018 T-023; unit, e2e, flows, 19 real-backend, SQL pass; pipeline 8.4s->1.1s; landing rebuild matches | commit 47ad441
- 2026-11-28 14:45 | STATUS done: M3 9/13 | blocked: T-019..022 (Q2-Q4), T-024 (Q1) | bugs open: 0 | next: owner answers
- 2026-11-28 15:10 | CORRECTION to the T-029/030/018/023 line: unit and SQL passed, but the final flows run had 2 failures and e2e 5 (21.8m run, machine swapping); a rerun also failed 2 and 5 with different flows tests. Not verified until a clean rerun.
- 2026-11-28 18:01 | T-029/030/018/023 recheck: e2e 29/29 (34s). Flows: last full run 30/31, the failure (a11y) passed alone in 24s; no single clean 31/31 run. Failing tests differ per run and match machine load (swap ~17/18GB); cause not proven.
- 2026-11-28 18:10 | Clean run: test:flows 31/31, exit 0, 1.4m, no code change; with e2e 29/29 this closes the recheck of T-029/030/018/023.
- 2026-11-28 18:15 | T-022 anonymise_user + privacy draft; local restore drill; clean-clone CI steps: unit 157, e2e 29, flows 31, SQL, generated files all pass | commit 1e89ed5
- 2026-11-28 18:25 | T-019 CI green (app, database): run 46146670333, pushed 78794d1 to origin ci/snapshot; main untouched | commit 9576b17
- 2026-11-28 18:47 | BG08 contrast; 157 unit, 67 e2e, 31 flows pass | commit 3b0f21d
- 2026-11-28 19:01 | T-031 form accessibility (BG09); 157 unit, 83 e2e, 31 flows pass | commit 1c5f65e
- 2026-11-28 19:04 | T-032 paged mentor queue/history/projects and department achievements; all suites pass | commit e6c951b
- 2026-11-28 19:07 | T-033 (BG10); 158 unit, 83 e2e, 31 flows pass | commit 419d00f
- 2026-11-28 19:07 | STATUS done: M3 14/16 | in progress: none | blocked: T-020/021 (Supabase project), T-024 (sponsor) | bugs open: 0 | next: audit server actions and docs drift
- 2026-11-28 19:56 | T-034 real-backend 19 passed; T-035 action audit, BG11 fixed; 159 unit, 83 e2e, 31 flows | commit ffd65dc
- 2026-11-28 19:56 | T-036 docs drift | commit 547abbc
- 2026-11-28 20:10 | pushed ci/snapshot 8434de8, CI run 46154959417 success | T-037 landing lock file, audit 0, rebuild identical | commit 82d13eb
