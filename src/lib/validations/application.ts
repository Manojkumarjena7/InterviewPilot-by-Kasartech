import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  PAYROLL_TYPES,
  type ApplicationInput,
} from "@/lib/types/application";

export type ApplicationFieldErrors = Partial<Record<keyof ApplicationInput, string>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts optional +, digits, spaces, dashes, parens — at least 7 digits total.
export const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

/**
 * Validates raw form input. Returns an empty object when the input is valid.
 * This is intentionally dependency-free (no zod) and runs identically in the
 * browser (for instant feedback) and in the server action (source of truth).
 */
export function validateApplicationInput(input: ApplicationInput): ApplicationFieldErrors {
  const errors: ApplicationFieldErrors = {};

  if (!input.company_name.trim()) {
    errors.company_name = "Company name is required.";
  } else if (input.company_name.trim().length > 200) {
    errors.company_name = "Company name is too long (max 200 characters).";
  }

  if (!input.job_role.trim()) {
    errors.job_role = "Job role is required.";
  } else if (input.job_role.trim().length > 200) {
    errors.job_role = "Job role is too long (max 200 characters).";
  }

  if (!APPLICATION_SOURCES.includes(input.source)) {
    errors.source = "Select a valid source.";
  }

  if (!PAYROLL_TYPES.includes(input.payroll_type)) {
    errors.payroll_type = "Select a valid payroll type.";
  }

  if (!APPLICATION_STATUSES.includes(input.current_status)) {
    errors.current_status = "Select a valid status.";
  }

  if (!input.date_applied) {
    errors.date_applied = "Date applied is required.";
  } else if (Number.isNaN(Date.parse(input.date_applied))) {
    errors.date_applied = "Enter a valid date.";
  } else if (new Date(input.date_applied) > new Date()) {
    errors.date_applied = "Date applied cannot be in the future.";
  }

  if (input.recruiter_email.trim() && !EMAIL_RE.test(input.recruiter_email.trim())) {
    errors.recruiter_email = "Enter a valid email address.";
  }

  if (input.recruiter_phone.trim() && !PHONE_RE.test(input.recruiter_phone.trim())) {
    errors.recruiter_phone = "Enter a valid phone number.";
  }

  if (input.expected_salary.trim()) {
    const n = Number(input.expected_salary);
    if (Number.isNaN(n) || n < 0) {
      errors.expected_salary = "Expected salary must be a positive number.";
    } else if (n > 999999999) {
      errors.expected_salary = "Expected salary is too large.";
    }
  }

  if (input.offered_salary.trim()) {
    const n = Number(input.offered_salary);
    if (Number.isNaN(n) || n < 0) {
      errors.offered_salary = "Offered salary must be a positive number.";
    } else if (n > 999999999) {
      errors.offered_salary = "Offered salary is too large.";
    }
  }

  return errors;
}

export function hasErrors(errors: ApplicationFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * Converts validated form input into the shape Supabase expects:
 * empty optional strings become null, numeric strings become numbers.
 */
export function toApplicationRow(input: ApplicationInput) {
  return {
    company_name: input.company_name.trim(),
    job_role: input.job_role.trim(),
    source: input.source,
    recruiter_name: input.recruiter_name.trim() || null,
    recruiter_phone: input.recruiter_phone.trim() || null,
    recruiter_email: input.recruiter_email.trim() || null,
    payroll_type: input.payroll_type,
    client_name: input.client_name.trim() || null,
    resume_used: input.resume_used.trim() || null,
    expected_salary: input.expected_salary.trim() === "" ? null : Number(input.expected_salary),
    offered_salary: input.offered_salary.trim() === "" ? null : Number(input.offered_salary),
    current_status: input.current_status,
    date_applied: input.date_applied,
  };
}
