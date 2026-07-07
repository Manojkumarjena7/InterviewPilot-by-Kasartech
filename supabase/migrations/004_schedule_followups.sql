-- InterviewPilot - Module 4 migration: Interview Schedule & Follow-up Management
-- Run this once in the Supabase SQL Editor, AFTER schema.sql,
-- 002_interview_workspace.sql, and 003_interview_progress.sql. Safe to
-- re-run.
--
-- Purely additive: nothing in schema.sql, 002, or 003 is modified.
--
-- Note: interview SCHEDULING itself does not get a new table. Per the
-- Module 4 spec, scheduling reuses Module 3's interview_rounds table
-- directly (scheduled_at, round_type, status, round_name, application_id
-- already exist there) — this migration only adds the new follow-ups
-- table and reuses the existing public.set_updated_at() trigger function
-- from schema.sql.

-- ────────────────────────────────────────────────────────────
-- Enums
-- ────────────────────────────────────────────────────────────
do $$ begin
  create type public.follow_up_type as enum (
    'Recruiter Follow-up',
    'Interview Feedback',
    'Document Submission',
    'Offer Follow-up',
    'Joining Follow-up',
    'Other'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.follow_up_status as enum ('Pending', 'Completed', 'Cancelled');
exception when duplicate_object then null;
end $$;

-- ────────────────────────────────────────────────────────────
-- application_follow_ups
--
-- "Overdue" is NOT a stored column — it is always derived as
-- (status = 'Pending' AND due_at < now()), computed in application code
-- at read time. Storing it would just be a cache that could drift out of
-- sync with the passage of time itself (a row doesn't change, but
-- "now" does), which is exactly the kind of duplicated, driftable state
-- the spec asks to avoid.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_follow_ups (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  follow_up_type  public.follow_up_type not null default 'Recruiter Follow-up',
  title           text not null check (char_length(trim(title)) > 0),
  description     text,
  due_at          timestamptz not null,
  status          public.follow_up_status not null default 'Pending',
  completed_at    timestamptz,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_follow_ups_application_id_idx
  on public.application_follow_ups (application_id);
create index if not exists application_follow_ups_user_id_idx
  on public.application_follow_ups (user_id);
-- Covers the Dashboard's "pending follow-ups, soonest due_at first" query,
-- which also yields "overdue first" for free since overdue due_at values
-- are chronologically earlier than not-yet-due ones.
create index if not exists application_follow_ups_user_status_due_idx
  on public.application_follow_ups (user_id, status, due_at);

drop trigger if exists application_follow_ups_set_updated_at on public.application_follow_ups;
create trigger application_follow_ups_set_updated_at
  before update on public.application_follow_ups
  for each row
  execute function public.set_updated_at();

alter table public.application_follow_ups enable row level security;

drop policy if exists "Users can view their own follow-ups" on public.application_follow_ups;
create policy "Users can view their own follow-ups"
  on public.application_follow_ups for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own follow-ups" on public.application_follow_ups;
create policy "Users can insert their own follow-ups"
  on public.application_follow_ups for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own follow-ups" on public.application_follow_ups;
create policy "Users can update their own follow-ups"
  on public.application_follow_ups for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own follow-ups" on public.application_follow_ups;
create policy "Users can delete their own follow-ups"
  on public.application_follow_ups for delete
  using (auth.uid() = user_id);
