export const DOCUMENT_TYPES = [
  "Resume",
  "Job Description",
  "Offer Letter",
  "Assignment",
  "Assessment",
  "Interview Invitation",
  "Salary Structure",
  "Joining Letter",
  "Relieving Letter",
  "Payslip",
  "Experience Letter",
  "Government ID",
  "Other",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_STATUSES = ["Requested", "Uploaded", "Pending", "Verified", "Rejected"] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const JD_REVIEW_STATUSES = ["Reviewed", "Not Reviewed"] as const;
export type JdReviewStatus = (typeof JD_REVIEW_STATUSES)[number];

/** A single resume version for an application. Unlimited per application. */
export interface ApplicationResume {
  id: string;
  application_id: string;
  user_id: string;
  title: string; // e.g. "GenAI Resume", "Python Resume"
  version: string;
  description: string | null;
  storage_path: string;
  file_size: number | null;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

export interface ApplicationResumeInput {
  title: string;
  version: string;
  description: string;
}

export function emptyApplicationResumeInput(): ApplicationResumeInput {
  return {
    title: "",
    version: "",
    description: "",
  };
}

/** Job Description for an application. One per application. */
export interface ApplicationJobDescription {
  id: string;
  application_id: string;
  user_id: string;
  storage_path: string | null;
  title: string | null;
  notes: string | null;
  review_status: JdReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface ApplicationJobDescriptionInput {
  title: string;
  notes: string;
  review_status: JdReviewStatus;
}

export function emptyApplicationJobDescriptionInput(): ApplicationJobDescriptionInput {
  return {
    title: "",
    notes: "",
    review_status: "Not Reviewed",
  };
}

export function jobDescriptionToInput(jd: ApplicationJobDescription): ApplicationJobDescriptionInput {
  return {
    title: jd.title ?? "",
    notes: jd.notes ?? "",
    review_status: jd.review_status,
  };
}

/** General document (offer, assessment, etc). Multiple per application. */
export interface ApplicationDocument {
  id: string;
  application_id: string;
  user_id: string;
  document_type: DocumentType;
  title: string;
  description: string | null;
  version: string | null;
  status: DocumentStatus;
  storage_path: string | null;
  file_size: number | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationDocumentInput {
  document_type: DocumentType;
  title: string;
  description: string;
  version: string;
  status: DocumentStatus;
}

export function emptyApplicationDocumentInput(): ApplicationDocumentInput {
  return {
    document_type: "Other",
    title: "",
    description: "",
    version: "",
    status: "Pending",
  };
}

export function documentToInput(doc: ApplicationDocument): ApplicationDocumentInput {
  return {
    document_type: doc.document_type,
    title: doc.title,
    description: doc.description ?? "",
    version: doc.version ?? "",
    status: doc.status,
  };
}

/** Email history record. Multiple per application. */
export interface ApplicationEmailHistoryEntry {
  id: string;
  application_id: string;
  user_id: string;
  subject: string;
  from_address: string;
  to_address: string;
  email_date: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationEmailHistoryInput {
  subject: string;
  from_address: string;
  to_address: string;
  email_date: string; // datetime-local value or ISO string
  summary: string;
}

export function emptyApplicationEmailHistoryInput(): ApplicationEmailHistoryInput {
  return {
    subject: "",
    from_address: "",
    to_address: "",
    email_date: "",
    summary: "",
  };
}

export function emailHistoryToInput(entry: ApplicationEmailHistoryEntry): ApplicationEmailHistoryInput {
  // Convert ISO to datetime-local format for the input
  const date = new Date(entry.email_date);
  if (Number.isNaN(date.getTime())) {
    return {
      subject: entry.subject,
      from_address: entry.from_address,
      to_address: entry.to_address,
      email_date: "",
      summary: entry.summary ?? "",
    };
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  const datetimeLocal = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
  return {
    subject: entry.subject,
    from_address: entry.from_address,
    to_address: entry.to_address,
    email_date: datetimeLocal,
    summary: entry.summary ?? "",
  };
}
