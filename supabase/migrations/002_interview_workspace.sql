-- InterviewPilot - Module 2 migration: Interview Workspace
-- Run this once in the Supabase SQL Editor, AFTER supabase/schema.sql.
-- Safe to re-run: guards are included so it won't error on a second run.
--
-- This migration is purely additive with respect to Module 1:
--   - No existing Module 1 table is dropped or restructured.
--   - The only change to `applications` is two new NULLABLE columns
--     (recruiter_company, recruiter_notes) required for the Recruiter tab.
--     Existing rows are unaffected; existing queries are unaffected.

-- ────────────────────────────────────────────────────────────
-- Module 1 addendum: two new recruiter fields, additive only
-- ────────────────────────────────────────────────────────────
alter table public.applications
  add column if not exists recruiter_company text,
  add column if not exists recruiter_notes text;

-- ────────────────────────────────────────────────────────────
-- Enum for timeline stages
-- ────────────────────────────────────────────────────────────
do $$ begin
  create type public.interview_stage as enum (
    'Applied',
    'HR Call',
    'L1',
    'L2',
    'L3',
    'Manager Round',
    'HR Round',
    'Offer',
    'Rejected',
    'Joined'
  );
exception when duplicate_object then null;
end $$;

-- ────────────────────────────────────────────────────────────
-- timeline_events
-- ────────────────────────────────────────────────────────────
create table if not exists public.timeline_events (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  stage           public.interview_stage not null,
  title           text not null check (char_length(trim(title)) > 0),
  description     text,
  event_date      date not null,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists timeline_events_application_id_idx on public.timeline_events (application_id);
create index if not exists timeline_events_user_id_idx on public.timeline_events (user_id);
-- Covers the primary access pattern: "all events for this application, in
-- chronological order" — the composite index serves both the WHERE and
-- ORDER BY in a single index scan.
create index if not exists timeline_events_app_date_idx
  on public.timeline_events (application_id, event_date, created_at);

drop trigger if exists timeline_events_set_updated_at on public.timeline_events;
create trigger timeline_events_set_updated_at
  before update on public.timeline_events
  for each row
  execute function public.set_updated_at();

alter table public.timeline_events enable row level security;

drop policy if exists "Users can view their own timeline events" on public.timeline_events;
create policy "Users can view their own timeline events"
  on public.timeline_events for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own timeline events" on public.timeline_events;
create policy "Users can insert their own timeline events"
  on public.timeline_events for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own timeline events" on public.timeline_events;
create policy "Users can update their own timeline events"
  on public.timeline_events for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own timeline events" on public.timeline_events;
create policy "Users can delete their own timeline events"
  on public.timeline_events for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_notes
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_notes (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  title           text not null check (char_length(trim(title)) > 0),
  content         text not null default '',

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_notes_application_id_idx on public.application_notes (application_id);
create index if not exists application_notes_user_id_idx on public.application_notes (user_id);
-- Covers "all notes for this application, latest-activity first".
create index if not exists application_notes_app_updated_idx
  on public.application_notes (application_id, updated_at desc);

drop trigger if exists application_notes_set_updated_at on public.application_notes;
create trigger application_notes_set_updated_at
  before update on public.application_notes
  for each row
  execute function public.set_updated_at();

alter table public.application_notes enable row level security;

drop policy if exists "Users can view their own notes" on public.application_notes;
create policy "Users can view their own notes"
  on public.application_notes for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own notes" on public.application_notes;
create policy "Users can insert their own notes"
  on public.application_notes for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own notes" on public.application_notes;
create policy "Users can update their own notes"
  on public.application_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own notes" on public.application_notes;
create policy "Users can delete their own notes"
  on public.application_notes for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_attachments
-- (metadata only — the actual file bytes live in Supabase Storage,
-- bucket "attachments", set up below)
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_attachments (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  file_name       text not null check (char_length(trim(file_name)) > 0),
  file_type       text not null,
  storage_path    text not null unique,

  uploaded_at     timestamptz not null default now()
);

create index if not exists application_attachments_application_id_idx on public.application_attachments (application_id);
create index if not exists application_attachments_user_id_idx on public.application_attachments (user_id);
create index if not exists application_attachments_app_uploaded_idx
  on public.application_attachments (application_id, uploaded_at desc);

alter table public.application_attachments enable row level security;

drop policy if exists "Users can view their own attachments" on public.application_attachments;
create policy "Users can view their own attachments"
  on public.application_attachments for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own attachments" on public.application_attachments;
create policy "Users can insert their own attachments"
  on public.application_attachments for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete their own attachments" on public.application_attachments;
create policy "Users can delete their own attachments"
  on public.application_attachments for delete
  using (auth.uid() = user_id);

-- No update policy: attachments are immutable metadata (upload or delete
-- and re-upload — there is no "edit" concept for a stored file, matching
-- the Module 2 spec which lists Upload / Preview / Download / Delete only).

-- ────────────────────────────────────────────────────────────
-- Supabase Storage bucket for attachment files
-- ────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

-- Storage objects are stored at path "<user_id>/<application_id>/<file>",
-- so `storage.foldername(name)[1]` is always the owning user's id. This
-- means the file's access control lives in the path itself, independent
-- of the application_attachments table (defense in depth: even if the
-- metadata row were somehow missing, the file itself is still only
-- readable/writable by the user whose id prefixes its path).
drop policy if exists "Users can upload their own attachment files" on storage.objects;
create policy "Users can upload their own attachment files"
  on storage.objects for insert
  with check (
    bucket_id = 'attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can view their own attachment files" on storage.objects;
create policy "Users can view their own attachment files"
  on storage.objects for select
  using (
    bucket_id = 'attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can delete their own attachment files" on storage.objects;
create policy "Users can delete their own attachment files"
  on storage.objects for delete
  using (
    bucket_id = 'attachments'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
