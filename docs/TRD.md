# Technical requirements and design

Product requirements: [PRD](../PRD.md). Status per requirement: [REQUIREMENTS_STATUS.md](REQUIREMENTS_STATUS.md).

## Stack
Next.js 16 (App Router, server actions), React 19, Zod 4, TypeScript, Tailwind, Recharts, Supabase (Auth, Postgres, Storage), Vite + three.js (landing), Vitest, Playwright. Exact versions: `package.json`, `landing/package.json`. Node.js 22.12+ (the app runs on 20.9+; the test runner needs 22.12+).

## Environment
| Variable | Use |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL; decides demo or live mode |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional, server only |
| `NEXT_PUBLIC_DEMO_MODE` | `false` for a local Supabase, `true` to force demo |
| `NEXT_PUBLIC_APP_URL` | Canonical URL for auth redirects |

## Rules for new work
1. Validate input with Zod in the server action.
2. Anything that changes status, membership, role or points goes through a `SECURITY DEFINER` function that checks `auth.uid()`; do not add a client write policy for it.
3. New table: enable row security, add policies, add a scenario in `tests/sql/` that tries to break them.
4. Live mode returns real rows or an empty state, never sample data.
5. After a schema change: `npm run db:consolidate`, regenerate [DATA_MODEL.md](DATA_MODEL.md). After an action change: `npm run docs:api`.

## Known technical debt
- The API returns at most 1000 rows per request. Reports, the audit export and the member roster page past it (`lib/supabase/fetch-all.ts`); other lists (a user's own records, explore, collaboration hub) do not.
- A user with several memberships files new records under the earliest active one.
- Types are partly `any` around Supabase joins; generated database types are not used.
- Roster and hub paging happens in the browser after loading everything; notifications and student search are capped at 20; mentor and department lists load every row and reveal 20 at a time.
- Department reports load all department rows per request and filter in memory; fine for one pilot department, not for an institution.
- `landing/` has no lock file, so a rebuild may pick newer packages. A rebuild on 28 Nov 2026 matched the committed output apart from asset hashes.
