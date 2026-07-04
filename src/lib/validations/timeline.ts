import { INTERVIEW_STAGES, type TimelineEventInput } from "@/lib/types/timeline";

export type TimelineEventFieldErrors = Partial<Record<keyof TimelineEventInput, string>>;

/**
 * Note: unlike `date_applied` in Module 1, `event_date` intentionally allows
 * future dates — a timeline entry is often used to record an *upcoming*
 * scheduled round (e.g. "L2 scheduled for next Tuesday"), not only things
 * that already happened.
 */
export function validateTimelineEventInput(
  input: TimelineEventInput
): TimelineEventFieldErrors {
  const errors: TimelineEventFieldErrors = {};

  if (!INTERVIEW_STAGES.includes(input.stage)) {
    errors.stage = "Select a valid stage.";
  }

  if (!input.title.trim()) {
    errors.title = "Title is required.";
  } else if (input.title.trim().length > 200) {
    errors.title = "Title is too long (max 200 characters).";
  }

  if (input.description.length > 4000) {
    errors.description = "Description is too long (max 4000 characters).";
  }

  if (!input.event_date) {
    errors.event_date = "Event date is required.";
  } else if (Number.isNaN(Date.parse(input.event_date))) {
    errors.event_date = "Enter a valid date.";
  }

  return errors;
}

export function hasTimelineErrors(errors: TimelineEventFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toTimelineEventRow(input: TimelineEventInput) {
  return {
    stage: input.stage,
    title: input.title.trim(),
    description: input.description.trim() || null,
    event_date: input.event_date,
  };
}
