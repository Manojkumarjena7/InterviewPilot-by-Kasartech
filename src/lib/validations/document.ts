import { DOCUMENT_TYPES, DOCUMENT_STATUSES, JD_REVIEW_STATUSES } from "@/lib/types/document";
import type {
  ApplicationResumeInput,
  ApplicationJobDescriptionInput,
  ApplicationDocumentInput,
  ApplicationEmailHistoryInput,
} from "@/lib/types/document";

export type DocumentFieldErrors = Partial<Record<keyof ApplicationDocumentInput, string>>;
export type ResumeFieldErrors = Partial<Record<keyof ApplicationResumeInput, string>>;
export type JdFieldErrors = Partial<Record<keyof ApplicationJobDescriptionInput, string>>;
export type EmailFieldErrors = Partial<Record<keyof ApplicationEmailHistoryInput, string>>;

export function validateApplicationDocumentInput(input: ApplicationDocumentInput): DocumentFieldErrors {
  const errors: DocumentFieldErrors = {};

  if (!DOCUMENT_TYPES.includes(input.document_type)) {
    errors.document_type = "Select a valid document type.";
  }
  if (!input.title.trim()) {
    errors.title = "Title is required.";
  } else if (input.title.length > 200) {
    errors.title = "Too long (max 200 characters).";
  }
  if (input.description.length > 4000) {
    errors.description = "Too long (max 4000 characters).";
  }
  if (input.version.length > 100) {
    errors.version = "Too long (max 100 characters).";
  }
  if (!DOCUMENT_STATUSES.includes(input.status)) {
    errors.status = "Select a valid status.";
  }

  return errors;
}

export function hasDocumentErrors(errors: DocumentFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toApplicationDocumentRow(input: ApplicationDocumentInput) {
  return {
    document_type: input.document_type,
    title: input.title.trim(),
    description: input.description.trim() || null,
    version: input.version.trim() || null,
    status: input.status,
  };
}

export function validateApplicationResumeInput(input: ApplicationResumeInput): ResumeFieldErrors {
  const errors: ResumeFieldErrors = {};

  if (!input.title.trim()) {
    errors.title = "Resume title is required.";
  } else if (input.title.length > 200) {
    errors.title = "Too long (max 200 characters).";
  }
  if (!input.version.trim()) {
    errors.version = "Version is required.";
  } else if (input.version.length > 100) {
    errors.version = "Too long (max 100 characters).";
  }
  if (input.description.length > 4000) {
    errors.description = "Too long (max 4000 characters).";
  }

  return errors;
}

export function hasResumeErrors(errors: ResumeFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toApplicationResumeRow(input: ApplicationResumeInput) {
  return {
    title: input.title.trim(),
    version: input.version.trim(),
    description: input.description.trim() || null,
  };
}

export function validateApplicationJobDescriptionInput(
  input: ApplicationJobDescriptionInput
): JdFieldErrors {
  const errors: JdFieldErrors = {};

  if (input.title.length > 200) {
    errors.title = "Too long (max 200 characters).";
  }
  if (input.notes.length > 4000) {
    errors.notes = "Too long (max 4000 characters).";
  }
  if (!JD_REVIEW_STATUSES.includes(input.review_status)) {
    errors.review_status = "Select a valid review status.";
  }

  return errors;
}

export function hasJdErrors(errors: JdFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toApplicationJobDescriptionRow(input: ApplicationJobDescriptionInput) {
  return {
    title: input.title.trim() || null,
    notes: input.notes.trim() || null,
    review_status: input.review_status,
  };
}

export function validateApplicationEmailHistoryInput(
  input: ApplicationEmailHistoryInput
): EmailFieldErrors {
  const errors: EmailFieldErrors = {};

  if (!input.subject.trim()) {
    errors.subject = "Subject is required.";
  } else if (input.subject.length > 300) {
    errors.subject = "Too long (max 300 characters).";
  }
  if (!input.from_address.trim()) {
    errors.from_address = "From address is required.";
  } else if (input.from_address.length > 200) {
    errors.from_address = "Too long (max 200 characters).";
  }
  if (!input.to_address.trim()) {
    errors.to_address = "To address is required.";
  } else if (input.to_address.length > 200) {
    errors.to_address = "Too long (max 200 characters).";
  }
  if (!input.email_date) {
    errors.email_date = "Email date is required.";
  } else if (Number.isNaN(Date.parse(input.email_date))) {
    errors.email_date = "Enter a valid date/time.";
  }
  if (input.summary.length > 4000) {
    errors.summary = "Too long (max 4000 characters).";
  }

  return errors;
}

export function hasEmailErrors(errors: EmailFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toApplicationEmailHistoryRow(input: ApplicationEmailHistoryInput) {
  return {
    subject: input.subject.trim(),
    from_address: input.from_address.trim(),
    to_address: input.to_address.trim(),
    email_date: input.email_date ? new Date(input.email_date).toISOString() : null,
    summary: input.summary.trim() || null,
  };
}
