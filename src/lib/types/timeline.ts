export const INTERVIEW_STAGES = [
  "Applied",
  "HR Call",
  "L1",
  "L2",
  "L3",
  "Manager Round",
  "HR Round",
  "Offer",
  "Rejected",
  "Joined",
] as const;
export type InterviewStage = (typeof INTERVIEW_STAGES)[number];

/** A row exactly as it is stored in / returned from Supabase. */
export interface TimelineEvent {
  id: string;
  application_id: string;
  user_id: string;
  stage: InterviewStage;
  title: string;
  description: string | null;
  event_date: string; // ISO date string (YYYY-MM-DD)
  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server actions. */
export interface TimelineEventInput {
  stage: InterviewStage;
  title: string;
  description: string;
  event_date: string;
}

export const EMPTY_TIMELINE_EVENT_INPUT: TimelineEventInput = {
  stage: "Applied",
  title: "",
  description: "",
  event_date: "",
};

export function timelineEventToInput(event: TimelineEvent): TimelineEventInput {
  return {
    stage: event.stage,
    title: event.title,
    description: event.description ?? "",
    event_date: event.event_date,
  };
}
