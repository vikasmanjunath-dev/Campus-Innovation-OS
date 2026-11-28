-- Landing-page waitlist. Anyone may add a row; nobody can read rows without the service role.
create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (position('@' in email) > 1 and length(email) <= 254),
  role text not null check (role in ('student', 'teacher', 'recruiter')),
  college text check (college is null or length(college) <= 120),
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_signups_email_role_key on public.waitlist_signups (lower(email), role);

alter table public.waitlist_signups enable row level security;

drop policy if exists "anyone can join the waitlist" on public.waitlist_signups;
create policy "anyone can join the waitlist" on public.waitlist_signups
  for insert to anon, authenticated with check (true);
-- No select, update or delete policy: rows are readable only through the service role.
