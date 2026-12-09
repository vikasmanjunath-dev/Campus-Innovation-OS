# Runbook

## New environment
1. Create a Supabase project.
2. SQL editor, fresh database: run `supabase/production_schema_consolidated.sql`, then `supabase/seed.sql`.
   Existing database: run only the migrations not yet applied, in filename order.
3. Auth → URL configuration: site URL, `<url>/auth/callback` and `<url>/auth/callback?next=/reset-password` (or `<url>/**`).
4. Confirm the `evidence` bucket is private.
5. Set the four variables in [TRD.md](TRD.md), deploy.

Sign-in, sign-up and email limits are set in Supabase under Auth → Rate Limits; review them before inviting users.

## First administrators
Sign up in the app, then in the SQL editor:

```sql
update public.memberships set role = 'department_admin', status = 'active' where user_id = '<user id>';
```

For a platform administrator use `role = 'platform_admin'`. After that, approve members at `/dashboard/department/members`; later role changes happen there or at `/dashboard/admin/users`.

## Smoke test after deploy
Sign up a student and a mentor → approve the mentor → create a project with that mentor → request a stage with a file → approve as mentor → check the student's notification, points and history → export the department CSV.

## Pilot metrics
Weekly, with an owner connection (read-only, one department; `end` is exclusive, so for a mid-pilot note use tomorrow, or the overdue count is overstated):

```bash
psql "$DATABASE_URL" -v dept=<department uuid> -v start=2027-01-11 -v end=2027-02-08 -v invited=25 -f scripts/pilot-metrics.sql
```

The survey (KR3.3), report timing (KR4.1) and weekly note are in [PILOT_ONBOARDING.md](PILOT_ONBOARDING.md) §5.

## Limit sign-up to college email
Set at `/dashboard/admin` (platform administrator) or with SQL. Empty means any address. Applies to new sign-ups only; users can still change their email later in Auth.

```sql
update public.institutions set allowed_email_domains = '{college.edu}' where slug = '<institution slug>';
```

## Unreferenced uploads
`psql "$DATABASE_URL" -f scripts/orphan-evidence.sql` lists files no record uses. Review, then remove in Storage.

## Account deletion requests
They appear on `/dashboard/department/members`. Irreversible: back up first, confirm identity, then as database owner:

```sql
select * from public.anonymise_user('<user id>');
```

The function also replaces the sign-in email, clears the stored name, ends sessions and blocks the account (do not delete it: project history refers to it). Then, by hand: remove the returned files in Storage → `evidence`, and run the evidence backup with `--prune`. Verified records stay private for 3 years (assumed; see [PRIVACY.md](PRIVACY.md)). Names typed into free text (project descriptions, feedback) are not rewritten.

### Restore drill (28 Nov 2026, local)
`pg_dump -Fc`, then `pg_restore` as `supabase_admin` into an empty database: no errors, row, policy, trigger and function counts matched, 1 s on seed-sized data. Restoring as `postgres` fails on Supabase's system objects. Evidence file contents are in Storage, not in this dump: see Evidence files below. Not yet done on a hosted project.

## Health and alerts
From any machine with Node 22 (cron, a CI schedule): `node scripts/health-check.mjs https://<app url> 3000` prints OK or FAIL and exits 1 when the reply is not 200 with `ok`, is slower than 3000 ms, or does not arrive within 8 s. Point an uptime monitor at `/api/health`: 200 `{"ok":true}`, or 503 within 5 s when the database does not answer.

## Backup
`DATABASE_URL=... sh scripts/backup.sh <dir>`; add `RESTORE_URL=<empty scratch database>` to prove the dump restores. Treat dumps as personal data. `pg_dump` must be at least the server's major version (Supabase runs 17). With the service key set the script also copies evidence files to `<dir>/evidence`; without it, it warns that they are not backed up.

### Evidence files
With `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set for the project (never commit the key):

```sh
node scripts/backup-evidence.mjs <dir>            # copy new files (backup.sh runs this)
node scripts/backup-evidence.mjs <dir> --restore  # upload only the ones Storage has lost
node scripts/backup-evidence.mjs <dir> --prune    # also delete copies no record refers to
```

Exit 1 lists files that could not be copied; treat a missing file as a guardrail breach. The directory holds personal data: keep it encrypted, and run `--prune` after an account deletion. Use an empty directory made for this: `--prune` deletes every other file in it. Local drill, 30 Nov 2026: 153 files copied, one deleted and restored with the same checksum and type. Not yet done on a hosted project.

## Load test
`node scripts/load-test.mjs` (variables listed at its top) signs in one test account and runs 200 simulated users reading pages and data for 60 s, printing p50, p95 and errors. Local or staging only. Local run, 7 Dec 2026, 5,000 projects: all reads p95 41 ms, 0 errors (before `20261207000027`: 6.1 s, 27 errors). Not yet run on hosted.

## Enforcing the script policy
`CSP_ENFORCE=true` at build and run time. All walkthroughs pass with it (30 Nov 2026).

## Problems
| Symptom | Check |
|---|---|
| App shows "Demo mode" | `NEXT_PUBLIC_SUPABASE_URL` is unset or local; rebuild after setting it |
| Sign-up fails | Seed not run, or role not student/mentor |
| Mentor missing from list | Membership still pending |
| Empty department pages | Account is not an active `department_admin` |
| Empty audit log | Only `platform_admin` can read it |

## Backup and rollback
Use Supabase backups (plan dependent). There are no down migrations; restore from backup to roll back a schema change.

## Dependencies (monthly)

CI runs npm 10 (Node 22). Write the lockfile with `npx npm@10 update` then `npx npm@10 install`, and check it with `npx npm@10 ci`.
1. `npm audit --audit-level=high` (CI runs it on every push; must stay at 0).
2. `npm outdated`; apply updates inside the allowed ranges with `npm update`, then run `npm test`, `npm run build`, `npm run test:e2e`, `npm run test:flows`, and push `ci/snapshot` to confirm CI.
3. Majors one at a time on their own commit, with the suites above; never bundle them with fixes.

State on 2026-12-09: audit 0 findings; 17 packages have in-range updates (including next 16.5.1, @supabase/supabase-js 2.120.0, @playwright/test 1.65.2); majors waiting: @hookform/resolvers 7, @supabase/ssr 0.12, eslint 10, framer-motion 15, jsdom 31, lucide-react 1, tailwindcss 4, typescript 7, @types/node 26, tailwind-merge 3.
