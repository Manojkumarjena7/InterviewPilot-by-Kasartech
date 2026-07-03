-- InterviewPilot - Module 1 schema
-- Run this once in the Supabase SQL Editor for your project.
-- Safe to re-run: guards are included so it won't error on a second run,
-- but it will NOT silently alter an already-modified table.

-- ────────────────────────────────────────────────────────────
-- Extensions
-- ────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- Enums
-- ────────────────────────────────────────────────────────────
do $$ begin
  create type application_source as enum ('Naukri', 'LinkedIn', 'Referral', 'Other');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type application_status as enum (
    'Applied',
    'Recruiter Screen',
    'Interviewing',
    'Offer',
    'Rejected',
    'On Hold',
    'Withdrawn'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type application_payroll_type as enum (
    'Full-time (Direct)',
    'Contract',
    'Contract to Hire (C2H)',
    'Third-party Payroll',
    'Other'
  );
exception when duplicate_object then null;
end $$;

-- ────────────────────────────────────────────────────────────
-- Table
-- ────────────────────────────────────────────────────────────
create table if not exists public.applications (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid not null references auth.users(id) on delete cascade,

  company_name      text not null check (char_length(trim(company_name)) > 0),
  job_role          text not null check (char_length(trim(job_role)) > 0),
  source            application_source not null default 'Other',

  recruiter_name    text,
  recruiter_phone   text,
  recruiter_email   text,

  payroll_type      application_payroll_type not null default 'Full-time (Direct)',
  client_name       text,
  resume_used       text,

  expected_salary   numeric(12, 2) check (expected_salary is null or expected_salary >= 0),
  offered_salary    numeric(12, 2) check (offered_salary is null or offered_salary >= 0),

  current_status    application_status not null default 'Applied',
  date_applied      date not null,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists applications_user_id_idx on public.applications (user_id);
create index if not exists applications_status_idx on public.applications (current_status);
create index if not exists applications_date_applied_idx on public.applications (date_applied desc);

-- ────────────────────────────────────────────────────────────
-- Keep updated_at accurate on every edit
-- ────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row
  execute function public.set_updated_at();

-- ────────────────────────────────────────────────────────────
-- Row Level Security — every user can only ever see/change their own rows
-- ────────────────────────────────────────────────────────────
alter table public.applications enable row level security;

drop policy if exists "Users can view their own applications" on public.applications;
create policy "Users can view their own applications"
  on public.applications for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own applications" on public.applications;
create policy "Users can insert their own applications"
  on public.applications for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own applications" on public.applications;
create policy "Users can update their own applications"
  on public.applications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own applications" on public.applications;
create policy "Users can delete their own applications"
  on public.applications for delete
  using (auth.uid() = user_id);
