import { ROUND_TYPES, ROUND_STATUSES, ROUND_RESULTS, type InterviewRoundInput } from "@/lib/types/round";

export type RoundFieldErrors = Partial<Record<keyof InterviewRoundInput, string>>;

export function validateInterviewRoundInput(input: InterviewRoundInput): RoundFieldErrors {
  const errors: RoundFieldErrors = {};

  const roundNumber = Number(input.round_number);
  if (!input.round_number.trim() || !Number.isInteger(roundNumber) || roundNumber <= 0) {
    errors.round_number = "Round number must be a positive whole number.";
  }

  if (!input.round_name.trim()) {
    errors.round_name = "Round name is required.";
  } else if (input.round_name.trim().length > 200) {
    errors.round_name = "Round name is too long (max 200 characters).";
  }

  if (!ROUND_TYPES.includes(input.round_type)) {
    errors.round_type = "Select a valid round type.";
  }
  if (!ROUND_STATUSES.includes(input.status)) {
    errors.status = "Select a valid status.";
  }
  if (!ROUND_RESULTS.includes(input.result)) {
    errors.result = "Select a valid result.";
  }

  if (input.scheduled_at && Number.isNaN(Date.parse(input.scheduled_at))) {
    errors.scheduled_at = "Enter a valid scheduled date/time.";
  }
  if (input.completed_at && Number.isNaN(Date.parse(input.completed_at))) {
    errors.completed_at = "Enter a valid completion date/time.";
  }
  if (
    input.scheduled_at &&
    input.completed_at &&
    !errors.scheduled_at &&
    !errors.completed_at &&
    new Date(input.completed_at) < new Date(input.scheduled_at)
  ) {
    errors.completed_at = "Completion time can't be before the scheduled time.";
  }

  if (input.interviewer_name.trim().length > 200) {
    errors.interviewer_name = "Too long (max 200 characters).";
  }
  if (input.description.length > 4000) {
    errors.description = "Too long (max 4000 characters).";
  }

  const longFields: Array<keyof InterviewRoundInput> = [
    "discussion_summary",
    "questions_asked",
    "answers_given",
    "technical_topics",
    "feedback_received",
    "performance_notes",
    "follow_up_action",
  ];
  for (const field of longFields) {
    if (input[field].length > 20000) {
      errors[field] = "Too long (max 20,000 characters).";
    }
  }

  return errors;
}

export function hasRoundErrors(errors: RoundFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * NOTE: scheduled_at and completed_at must already be full ISO strings
 * (or "") by the time this runs — the caller (a client component) is
 * responsible for converting the datetime-local input value via
 * lib/utils/format.ts's localDatetimeToIso *before* calling the Server
 * Action. This function deliberately does not call `new Date(...)` on
 * them itself: doing so here, inside the Server Action's Node.js runtime,
 * would reinterpret a naive local string using the server's timezone
 * instead of the user's, silently shifting the stored moment — e.g. a
 * user in IST picking 2:30 PM could get 2:30 PM UTC stored instead
 * (8:00 PM IST), a 5.5-hour error.
 */
export function toInterviewRoundRow(input: InterviewRoundInput) {
  return {
    round_number: Number(input.round_number),
    round_name: input.round_name.trim(),
    round_type: input.round_type,
    status: input.status,
    result: input.result,
    scheduled_at: input.scheduled_at || null,
    completed_at: input.completed_at || null,
    interviewer_name: input.interviewer_name.trim() || null,
    description: input.description.trim() || null,
    discussion_summary: input.discussion_summary.trim() || null,
    questions_asked: input.questions_asked.trim() || null,
    answers_given: input.answers_given.trim() || null,
    technical_topics: input.technical_topics.trim() || null,
    feedback_received: input.feedback_received.trim() || null,
    performance_notes: input.performance_notes.trim() || null,
    follow_up_action: input.follow_up_action.trim() || null,
  };
}
