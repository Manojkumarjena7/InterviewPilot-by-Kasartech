export const FOLLOW_UP_TYPES = [
  "Recruiter Follow-up",
  "Interview Feedback",
  "Document Submission",
  "Offer Follow-up",
  "Joining Follow-up",
  "Other",
] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];

export const FOLLOW_UP_STATUSES = ["Pending", "Completed", "Cancelled"] as const;
export type FollowUpStatus = (typeof FOLLOW_UP_STATUSES)[number];

/** A row exactly as it is stored in / returned from Supabase. */
export interface FollowUp {
  id: string;
  application_id: string;
  user_id: string;
  follow_up_type: FollowUpType;
  title: string;
  description: string | null;
  due_at: string;
  status: FollowUpStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server actions. */
export interface FollowUpInput {
  follow_up_type: FollowUpType;
  title: string;
  description: string;
  due_at: string; // datetime-local string, required
  status: FollowUpStatus;
  completed_at: string; // datetime-local string, or "" — system-managed by quick actions, but still editable
}

export function emptyFollowUpInput(): FollowUpInput {
  return {
    follow_up_type: "Recruiter Follow-up",
    title: "",
    description: "",
    due_at: "",
    status: "Pending",
    completed_at: "",
  };
}

/** Converts a stored timestamptz to the value a `datetime-local` input expects. */
function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function followUpToInput(followUp: FollowUp): FollowUpInput {
  return {
    follow_up_type: followUp.follow_up_type,
    title: followUp.title,
    description: followUp.description ?? "",
    due_at: toDatetimeLocal(followUp.due_at),
    status: followUp.status,
    completed_at: toDatetimeLocal(followUp.completed_at),
  };
}

/**
 * "Overdue" is never stored — it is always this derivation, computed at
 * read time from the current moment. Used identically by the Follow-ups
 * workspace tab and the Dashboard's Action Required section so the two
 * can never disagree with each other.
 */
export function isOverdue(followUp: { status: FollowUpStatus; due_at: string }): boolean {
  return followUp.status === "Pending" && new Date(followUp.due_at).getTime() < Date.now();
}
