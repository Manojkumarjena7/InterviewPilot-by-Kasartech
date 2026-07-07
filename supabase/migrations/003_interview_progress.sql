-- InterviewPilot - Module 3 migration: Interview Progress & Discussion History
-- Run this once in the Supabase SQL Editor, AFTER schema.sql and
-- 002_interview_workspace.sql. Safe to re-run.
--
-- Purely additive: nothing in schema.sql or 002_interview_workspace.sql is
-- modified. This migration only creates new types, tables, indexes, and
-- policies, and reuses the existing public.set_updated_at() trigger
-- function that schema.sql already defines.

-- ────────────────────────────────────────────────────────────
-- Enums
-- ────────────────────────────────────────────────────────────
do $$ begin
  create type public.progress_stage as enum (
    'Applied',
    'HR Call',
    'Assessment',
    'L1',
    'L2',
    'L3',
    'Manager Round',
    'HR Round',
    'Offer',
    'Joined',
    'Rejected',
    'Withdrawn'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.round_type as enum (
    'Virtual',
    'Face-to-Face',
    'Telephonic',
    'Assessment',
    'Other'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.round_status as enum (
    'Not Scheduled',
    'Scheduled',
    'Completed',
    'Cancelled'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.round_result as enum (
    'Pending',
    'Passed',
    'Failed',
    'On Hold',
    'No Show',
    'Cancelled'
  );
exception when duplicate_object then null;
end $$;

-- ────────────────────────────────────────────────────────────
-- application_progress_history
--
-- Deliberately append-only: there is no UPDATE or DELETE policy below,
-- so once a stage change is recorded it can never be edited or removed
-- through the API — only new entries can be added. "Current stage" is
-- not a separate column anywhere; it is always the most recent row for
-- an application_id, which is exactly what "do not delete previous
-- stage history when progress changes" requires as a structural
-- guarantee rather than an app-level convention.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_progress_history (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  stage           public.progress_stage not null,

  created_at      timestamptz not null default now()
);

create index if not exists application_progress_history_application_id_idx
  on public.application_progress_history (application_id);
create index if not exists application_progress_history_user_id_idx
  on public.application_progress_history (user_id);
-- Covers "latest stage for this application" (ORDER BY created_at DESC LIMIT 1)
-- and the dashboard's batched "latest stage for each of these applications".
create index if not exists application_progress_history_app_created_idx
  on public.application_progress_history (application_id, created_at desc);

alter table public.application_progress_history enable row level security;

drop policy if exists "Users can view their own progress history" on public.application_progress_history;
create policy "Users can view their own progress history"
  on public.application_progress_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own progress history" on public.application_progress_history;
create policy "Users can insert their own progress history"
  on public.application_progress_history for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

-- No UPDATE or DELETE policy: intentional. See the comment above the table.

-- ────────────────────────────────────────────────────────────
-- interview_rounds
--
-- One row per interview round. The seven discussion fields
-- (discussion_summary .. follow_up_action) live directly on this table
-- rather than in a separate child table: each round has exactly one of
-- each, so a child table would just be an artificial 1:1 split of the
-- same row — unnecessary complexity for a relationship that isn't
-- actually one-to-many. round_name/round_number are free-form (not an
-- enum) so any number of rounds, in any order, with any name, is
-- supported — this schema does not assume L1/L2/L3.
-- ────────────────────────────────────────────────────────────
create table if not exists public.interview_rounds (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  round_number    integer not null check (round_number > 0),
  round_name      text not null check (char_length(trim(round_name)) > 0),
  round_type      public.round_type not null default 'Virtual',
  status          public.round_status not null default 'Not Scheduled',
  result          public.round_result not null default 'Pending',

  scheduled_at    timestamptz,
  completed_at    timestamptz,
  interviewer_name text,
  description     text,

  discussion_summary text,
  questions_asked     text,
  answers_given       text,
  technical_topics    text,
  feedback_received   text,
  performance_notes   text,
  follow_up_action    text,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  unique (application_id, round_number)
);

create index if not exists interview_rounds_application_id_idx on public.interview_rounds (application_id);
create index if not exists interview_rounds_user_id_idx on public.interview_rounds (user_id);
create index if not exists interview_rounds_app_number_idx
  on public.interview_rounds (application_id, round_number);

drop trigger if exists interview_rounds_set_updated_at on public.interview_rounds;
create trigger interview_rounds_set_updated_at
  before update on public.interview_rounds
  for each row
  execute function public.set_updated_at();

alter table public.interview_rounds enable row level security;

drop policy if exists "Users can view their own interview rounds" on public.interview_rounds;
create policy "Users can view their own interview rounds"
  on public.interview_rounds for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own interview rounds" on public.interview_rounds;
create policy "Users can insert their own interview rounds"
  on public.interview_rounds for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own interview rounds" on public.interview_rounds;
create policy "Users can update their own interview rounds"
  on public.interview_rounds for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own interview rounds" on public.interview_rounds;
create policy "Users can delete their own interview rounds"
  on public.interview_rounds for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_hr_disclosures
--
-- Exactly one row per application (enforced by the unique constraint on
-- application_id) — a small set of application-specific facts the user
-- told a recruiter, edited in place, not a history log. This is
-- deliberately separate from application_notes: notes are a free-form,
-- multi-entry discussion log, while this is a fixed, structured set of
-- facts meant to be checked at a glance before a call.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_hr_disclosures (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null unique references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  current_company_told    text,
  current_ctc_told        text,
  expected_ctc_told       text,
  notice_period_told      text,
  last_working_day_told   text,
  reason_for_switch_told  text,
  current_location_told   text,
  preferred_location_told text,
  work_mode_told          text,
  availability_told       text,
  other_info              text,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_hr_disclosures_user_id_idx
  on public.application_hr_disclosures (user_id);

drop trigger if exists application_hr_disclosures_set_updated_at on public.application_hr_disclosures;
create trigger application_hr_disclosures_set_updated_at
  before update on public.application_hr_disclosures
  for each row
  execute function public.set_updated_at();

alter table public.application_hr_disclosures enable row level security;

drop policy if exists "Users can view their own HR disclosures" on public.application_hr_disclosures;
create policy "Users can view their own HR disclosures"
  on public.application_hr_disclosures for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own HR disclosures" on public.application_hr_disclosures;
create policy "Users can insert their own HR disclosures"
  on public.application_hr_disclosures for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own HR disclosures" on public.application_hr_disclosures;
create policy "Users can update their own HR disclosures"
  on public.application_hr_disclosures for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own HR disclosures" on public.application_hr_disclosures;
create policy "Users can delete their own HR disclosures"
  on public.application_hr_disclosures for delete
  using (auth.uid() = user_id);
