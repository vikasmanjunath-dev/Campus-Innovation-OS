# Testing

| Check | Command | Last result (28 Nov 2026) |
|---|---|---|
| Types | `npm run typecheck` | clean |
| Lint | `npm run lint` | clean |
| Unit | `npm test` | 474 passed in 86 files (re-run 20 Dec 2026) |
| Build | `npm run build` | compiles |
| Browser | `npm run test:e2e` | 118 passed |
| Demo journeys (after build) | `npm run test:flows` | 49 passed (WebKit 47 + 2 skipped, Firefox 48 + 1 skipped) |
| Demo journeys (after build) | `npm run test:flows` | 54 passed on Chromium (re-run 20 Dec 2026); earlier WebKit and Firefox runs: 49 and 48 passed |
| Real backend (local Supabase) | `npm run test:live` | 19 passed |
| Database scenarios (needs local PostgreSQL tools on PATH) | `npm run test:sql` | pass; also applies the consolidated schema to a fresh database |

Browser tests need Playwright's Chromium (`npx playwright install chromium`) or `CHROME_PATH`.

The `access` scenario lists, per role and table, how many rows can be read and deleted, plus who may upload to the evidence bucket; any change to those numbers fails until reviewed.
`tests/sql/expected/` holds the approved output. Lines starting `ERROR` there are attacks that must keep failing. After an intended change run `sh tests/sql/run.sh --update` and review the diff.

CI (`.github/workflows/ci.yml`) runs all of the above, including the real-backend journey on a Supabase built from the migrations (added 1 Dec 2026; first GitHub run passed the same day), checks the generated files and fails on high or critical dependency advisories. First GitHub run passed on 28 Nov 2026.

The landing page has its own suite: build it, run `npm run preview` in `landing/`, then `npm test` there (also a CI job; passed 9 Dec 2026).

## Load check (28 Nov 2026, local machine, 5,000 projects, 5 loads each, median)
Department overview 1.1 s · pipeline 1.1 s (8.4 s before it showed 50 rows at a time) · reports 0.6 s · explore 0.6 s. Command: top of `tests/live/perf.spec.ts`. The seed has no members or stage requests, and single server actions, CSV export and concurrency are not timed.

Landing LCP, emulated phone (1.6 Mbps, 150 ms, 4× CPU slowdown), local server: median 0.48 s. Not a real device.

## Real-backend test
Needs Docker and the Supabase CLI.

1. In an empty folder: `supabase init`, copy this project's `supabase/migrations/` and `supabase/seed.sql` into its `supabase/`, then `supabase start`.
2. In a copy of the app, set `.env.local`: the local API URL and anon key from `supabase status`, `NEXT_PUBLIC_DEMO_MODE=false`, `NEXT_PUBLIC_APP_URL=http://localhost:3125`.
3. `npm run build && npx next start -p 3125`
4. `LIVE_DB_CONTAINER=<database container> npm run test:live`

For the password-reset step also set `LIVE_MAIL_URL` to the local mail catcher, and in `supabase/config` set the site URL and allowed redirect to the app address.

It creates accounts and data each run; use only a throwaway database.

`tests/live/confirm.spec.ts` covers sign-up with email confirmation: set `enable_confirmations` to true in the Supabase config, then run it alone with `LIVE_CONFIRM=1` and `LIVE_MAIL_URL` (1 passed on 27 Nov 2026).

## Not covered
- Unit coverage of `lib/` is low for live-database paths (measured 30 Nov 2026); those rest on the live journeys and SQL scenarios.
- Accessibility is checked for control names, image text, one main heading, unique IDs and keyboard-only completion of create → request → approve; axe (including contrast) runs on every page in both themes in their initial state, and on the open dialogs and inline forms; visible focus is checked on the first 60 Tab stops of each page and open forms are checked at 375px; no screen-reader pass.
- No run against a hosted Supabase project; real email delivery is untested (confirmation was tested with the local mail catcher).
- The SQL scenarios use a stub of Supabase auth and storage; the real-backend test covers the main journeys only.
- Live-mode tests use a stand-in client and cover only some actions; queries and joins are unchecked.
- Several older unit tests pass only because of demo data.
