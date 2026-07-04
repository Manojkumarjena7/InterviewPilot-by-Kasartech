import { EMAIL_RE, PHONE_RE } from "@/lib/validations/application";
import type { RecruiterInput } from "@/lib/types/recruiter";

export type RecruiterFieldErrors = Partial<Record<keyof RecruiterInput, string>>;

export function validateRecruiterInput(input: RecruiterInput): RecruiterFieldErrors {
  const errors: RecruiterFieldErrors = {};

  if (input.recruiter_name.trim().length > 200) {
    errors.recruiter_name = "Name is too long (max 200 characters).";
  }

  if (input.recruiter_phone.trim() && !PHONE_RE.test(input.recruiter_phone.trim())) {
    errors.recruiter_phone = "Enter a valid phone number.";
  }

  if (input.recruiter_email.trim() && !EMAIL_RE.test(input.recruiter_email.trim())) {
    errors.recruiter_email = "Enter a valid email address.";
  }

  if (input.recruiter_company.trim().length > 200) {
    errors.recruiter_company = "Company is too long (max 200 characters).";
  }

  if (input.recruiter_notes.length > 4000) {
    errors.recruiter_notes = "Notes are too long (max 4000 characters).";
  }

  return errors;
}

export function hasRecruiterErrors(errors: RecruiterFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toRecruiterRow(input: RecruiterInput) {
  return {
    recruiter_name: input.recruiter_name.trim() || null,
    recruiter_phone: input.recruiter_phone.trim() || null,
    recruiter_email: input.recruiter_email.trim() || null,
    recruiter_company: input.recruiter_company.trim() || null,
    recruiter_notes: input.recruiter_notes.trim() || null,
  };
}
