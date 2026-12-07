# Runbook

## New environment
1. Create a Supabase project.
2. SQL editor, fresh database: run `supabase/production_schema_consolidated.sql`, then `supabase/seed.sql`.
   Existing database: run only the migrations not yet applied, in filename order.
3. Auth → URL configuration: site URL, `<url>/auth/callback` and `<url>/auth/callback?next=/reset-password` (or `<url>/**`).
4. Confirm the `evidence` bucket is private.
5. Set the four variables in [TRD.md](TRD.md), deploy.

## First administrators
Sign up in the app, then in the SQL editor:

```sql
update public.memberships set role = 'department_admin', status = 'active' where user_id = '<user id>';
```

For a platform administrator use `role = 'platform_admin'`. After that, approve members at `/dashboard/department/members`; later role changes happen there or at `/dashboard/admin/users`.

## Smoke test after deploy
Sign up a student and a mentor → approve the mentor → create a project with that mentor → request a stage with a file → approve as mentor → check the student's notification, points and history → export the department CSV.

## Account deletion requests
They appear on `/dashboard/department/members`. There is no automatic deletion, and removing an auth user can fail or take project history with it. Agree what must be kept with the institution before deleting anything, and back up first.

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
