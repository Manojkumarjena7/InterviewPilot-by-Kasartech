// These unions must stay in sync with the Postgres enums defined in
// supabase/schema.sql (application_source, application_status, application_payroll_type).

export const APPLICATION_SOURCES = [
  "Naukri",
  "LinkedIn",
  "Referral",
  "Other",
] as const;
export type ApplicationSource = (typeof APPLICATION_SOURCES)[number];

export const APPLICATION_STATUSES = [
  "Applied",
  "Recruiter Screen",
  "Interviewing",
  "Offer",
  "Rejected",
  "On Hold",
  "Withdrawn",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const PAYROLL_TYPES = [
  "Full-time (Direct)",
  "Contract",
  "Contract to Hire (C2H)",
  "Third-party Payroll",
  "Other",
] as const;
export type PayrollType = (typeof PAYROLL_TYPES)[number];

/** A row exactly as it is stored in / returned from Supabase. */
export interface Application {
  id: string;
  user_id: string;
  company_name: string;
  job_role: string;
  source: ApplicationSource;
  recruiter_name: string | null;
  recruiter_phone: string | null;
  recruiter_email: string | null;
  /** Added in the Module 2 migration for the Recruiter workspace tab. */
  recruiter_company: string | null;
  /** Added in the Module 2 migration for the Recruiter workspace tab. */
  recruiter_notes: string | null;
  payroll_type: PayrollType;
  client_name: string | null;
  resume_used: string | null;
  expected_salary: number | null;
  offered_salary: number | null;
  current_status: ApplicationStatus;
  date_applied: string; // ISO date string (YYYY-MM-DD)
  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server actions. */
export interface ApplicationInput {
  company_name: string;
  job_role: string;
  source: ApplicationSource;
  recruiter_name: string;
  recruiter_phone: string;
  recruiter_email: string;
  payroll_type: PayrollType;
  client_name: string;
  resume_used: string;
  expected_salary: string; // kept as string in the form, parsed on submit
  offered_salary: string;
  current_status: ApplicationStatus;
  date_applied: string;
}

export const EMPTY_APPLICATION_INPUT: ApplicationInput = {
  company_name: "",
  job_role: "",
  source: "Other",
  recruiter_name: "",
  recruiter_phone: "",
  recruiter_email: "",
  payroll_type: "Full-time (Direct)",
  client_name: "",
  resume_used: "",
  expected_salary: "",
  offered_salary: "",
  current_status: "Applied",
  date_applied: "",
};

export function applicationToInput(app: Application): ApplicationInput {
  return {
    company_name: app.company_name,
    job_role: app.job_role,
    source: app.source,
    recruiter_name: app.recruiter_name ?? "",
    recruiter_phone: app.recruiter_phone ?? "",
    recruiter_email: app.recruiter_email ?? "",
    payroll_type: app.payroll_type,
    client_name: app.client_name ?? "",
    resume_used: app.resume_used ?? "",
    expected_salary: app.expected_salary === null ? "" : String(app.expected_salary),
    offered_salary: app.offered_salary === null ? "" : String(app.offered_salary),
    current_status: app.current_status,
    date_applied: app.date_applied,
  };
}
