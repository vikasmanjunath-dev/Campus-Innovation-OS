# Testing

| Check | Command | Last result (27 Nov 2026) |
|---|---|---|
| Types | `npm run typecheck` | clean |
| Lint | `npm run lint` | clean |
| Unit | `npm test` | 143 passed |
| Build | `npm run build` | compiles |
| Browser | `npm run test:e2e` | 26 passed |
| Demo journeys (after build) | `npm run test:flows` | 27 passed |
| Real backend (local Supabase) | `npm run test:live` | 19 passed |
| Database scenarios (needs local PostgreSQL tools on PATH) | `npm run test:sql` | pass; also applies the consolidated schema to a fresh database |

Browser tests need Playwright's Chromium (`npx playwright install chromium`) or `CHROME_PATH`.

`tests/sql/expected/` holds the approved output. Lines starting `ERROR` there are attacks that must keep failing. After an intended change run `sh tests/sql/run.sh --update` and review the diff.

CI (`.github/workflows/ci.yml`) runs all of the above and checks the generated files. It has never run: the project is not yet in a git repository.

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
- Accessibility is checked only for control names, image text, one main heading and unique IDs; no screen-reader, contrast-in-app or keyboard-order pass.
- No run against a hosted Supabase project; real email delivery is untested (confirmation was tested with the local mail catcher).
- The SQL scenarios use a stub of Supabase auth and storage; the real-backend test covers the main journeys only.
- Live-mode tests use a stand-in client and cover only some actions; queries and joins are unchecked.
- Several older unit tests pass only because of demo data.
