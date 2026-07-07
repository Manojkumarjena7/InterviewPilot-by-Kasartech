import { FOLLOW_UP_TYPES, FOLLOW_UP_STATUSES, type FollowUpInput } from "@/lib/types/followUp";

export type FollowUpFieldErrors = Partial<Record<keyof FollowUpInput, string>>;

export function validateFollowUpInput(input: FollowUpInput): FollowUpFieldErrors {
  const errors: FollowUpFieldErrors = {};

  if (!FOLLOW_UP_TYPES.includes(input.follow_up_type)) {
    errors.follow_up_type = "Select a valid follow-up type.";
  }

  if (!input.title.trim()) {
    errors.title = "Title is required.";
  } else if (input.title.trim().length > 200) {
    errors.title = "Title is too long (max 200 characters).";
  }

  if (input.description.length > 4000) {
    errors.description = "Too long (max 4000 characters).";
  }

  if (!input.due_at) {
    errors.due_at = "Due date is required.";
  } else if (Number.isNaN(Date.parse(input.due_at))) {
    errors.due_at = "Enter a valid due date/time.";
  }

  if (!FOLLOW_UP_STATUSES.includes(input.status)) {
    errors.status = "Select a valid status.";
  }

  if (input.completed_at && Number.isNaN(Date.parse(input.completed_at))) {
    errors.completed_at = "Enter a valid completion date/time.";
  }

  return errors;
}

export function hasFollowUpErrors(errors: FollowUpFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * NOTE: due_at and completed_at must already be full ISO strings (or "")
 * by the time this runs — the caller (a client component) is responsible
 * for converting the datetime-local input value via
 * lib/utils/format.ts's localDatetimeToIso *before* calling the Server
 * Action. This function deliberately does not call `new Date(...)` on
 * them itself: doing so here, inside the Server Action's Node.js runtime,
 * would reinterpret a naive local string using the server's timezone
 * instead of the user's, silently shifting the stored moment.
 */
export function toFollowUpRow(input: FollowUpInput) {
  return {
    follow_up_type: input.follow_up_type,
    title: input.title.trim(),
    description: input.description.trim() || null,
    due_at: input.due_at || null,
    status: input.status,
    completed_at: input.completed_at || null,
  };
}
