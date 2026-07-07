-- InterviewPilot - Module 5 migration: Document & Resume Management
-- Run this once in the Supabase SQL Editor, AFTER migrations 001-004.
-- Safe to re-run.
--
-- Purely additive: nothing in previous migrations is modified.

-- ────────────────────────────────────────────────────────────
-- Enums
-- ────────────────────────────────────────────────────────────
do $$ begin
  create type public.document_type as enum (
    'Resume',
    'Job Description',
    'Offer Letter',
    'Assignment',
    'Assessment',
    'Interview Invitation',
    'Salary Structure',
    'Joining Letter',
    'Relieving Letter',
    'Payslip',
    'Experience Letter',
    'Government ID',
    'Other'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.document_status as enum (
    'Requested',
    'Uploaded',
    'Pending',
    'Verified',
    'Rejected'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.jd_review_status as enum ('Reviewed', 'Not Reviewed');
exception when duplicate_object then null;
end $$;

-- ────────────────────────────────────────────────────────────
-- application_resumes
--
-- Unlimited resume versions per application. Tracks which resume
-- was actually sent/used for each application. New resumes never
-- overwrite history — they're additive.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_resumes (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  title           text not null check (char_length(trim(title)) > 0),
  version         text not null,
  description     text,
  storage_path    text not null unique, -- Supabase Storage path
  file_size       integer,
  uploaded_at     timestamptz not null default now(),

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_resumes_application_id_idx
  on public.application_resumes (application_id);
create index if not exists application_resumes_user_id_idx
  on public.application_resumes (user_id);

drop trigger if exists application_resumes_set_updated_at on public.application_resumes;
create trigger application_resumes_set_updated_at
  before update on public.application_resumes
  for each row
  execute function public.set_updated_at();

alter table public.application_resumes enable row level security;

drop policy if exists "Users can view their own resumes" on public.application_resumes;
create policy "Users can view their own resumes"
  on public.application_resumes for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own resumes" on public.application_resumes;
create policy "Users can insert their own resumes"
  on public.application_resumes for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own resumes" on public.application_resumes;
create policy "Users can update their own resumes"
  on public.application_resumes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own resumes" on public.application_resumes;
create policy "Users can delete their own resumes"
  on public.application_resumes for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_job_descriptions
--
-- One record per application (unique constraint). Stores the JD,
-- notes, and a reviewed flag.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_job_descriptions (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null unique references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  storage_path    text,
  title           text,
  notes           text,
  review_status   public.jd_review_status not null default 'Not Reviewed',

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_job_descriptions_user_id_idx
  on public.application_job_descriptions (user_id);

drop trigger if exists application_job_descriptions_set_updated_at on public.application_job_descriptions;
create trigger application_job_descriptions_set_updated_at
  before update on public.application_job_descriptions
  for each row
  execute function public.set_updated_at();

alter table public.application_job_descriptions enable row level security;

drop policy if exists "Users can view their own job descriptions" on public.application_job_descriptions;
create policy "Users can view their own job descriptions"
  on public.application_job_descriptions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own job descriptions" on public.application_job_descriptions;
create policy "Users can insert their own job descriptions"
  on public.application_job_descriptions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own job descriptions" on public.application_job_descriptions;
create policy "Users can update their own job descriptions"
  on public.application_job_descriptions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own job descriptions" on public.application_job_descriptions;
create policy "Users can delete their own job descriptions"
  on public.application_job_descriptions for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_documents
--
-- General document tracking: resumes, offer letters, assessments,
-- email attachments, etc. Each document has a type, status, version,
-- and optional storage path.
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_documents (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  document_type   public.document_type not null,
  title           text not null check (char_length(trim(title)) > 0),
  description     text,
  version         text,
  status          public.document_status not null default 'Pending',
  storage_path    text,
  file_size       integer,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_documents_application_id_idx
  on public.application_documents (application_id);
create index if not exists application_documents_user_id_idx
  on public.application_documents (user_id);
create index if not exists application_documents_app_type_idx
  on public.application_documents (application_id, document_type);

drop trigger if exists application_documents_set_updated_at on public.application_documents;
create trigger application_documents_set_updated_at
  before update on public.application_documents
  for each row
  execute function public.set_updated_at();

alter table public.application_documents enable row level security;

drop policy if exists "Users can view their own documents" on public.application_documents;
create policy "Users can view their own documents"
  on public.application_documents for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own documents" on public.application_documents;
create policy "Users can insert their own documents"
  on public.application_documents for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own documents" on public.application_documents;
create policy "Users can update their own documents"
  on public.application_documents for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own documents" on public.application_documents;
create policy "Users can delete their own documents"
  on public.application_documents for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- application_email_history
--
-- Lightweight email log: subject, from, to, date, summary.
-- Manual entry only (not email integration).
-- ────────────────────────────────────────────────────────────
create table if not exists public.application_email_history (
  id              uuid primary key default uuid_generate_v4(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,

  subject         text not null,
  from_address    text not null,
  to_address      text not null,
  email_date      timestamptz not null,
  summary         text,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists application_email_history_application_id_idx
  on public.application_email_history (application_id);
create index if not exists application_email_history_user_id_idx
  on public.application_email_history (user_id);
create index if not exists application_email_history_app_date_idx
  on public.application_email_history (application_id, email_date desc);

drop trigger if exists application_email_history_set_updated_at on public.application_email_history;
create trigger application_email_history_set_updated_at
  before update on public.application_email_history
  for each row
  execute function public.set_updated_at();

alter table public.application_email_history enable row level security;

drop policy if exists "Users can view their own email history" on public.application_email_history;
create policy "Users can view their own email history"
  on public.application_email_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own email history" on public.application_email_history;
create policy "Users can insert their own email history"
  on public.application_email_history for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own email history" on public.application_email_history;
create policy "Users can update their own email history"
  on public.application_email_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own email history" on public.application_email_history;
create policy "Users can delete their own email history"
  on public.application_email_history for delete
  using (auth.uid() = user_id);
