export const ROUND_TYPES = ["Virtual", "Face-to-Face", "Telephonic", "Assessment", "Other"] as const;
export type RoundType = (typeof ROUND_TYPES)[number];

export const ROUND_STATUSES = ["Not Scheduled", "Scheduled", "Completed", "Cancelled"] as const;
export type RoundStatus = (typeof ROUND_STATUSES)[number];

export const ROUND_RESULTS = ["Pending", "Passed", "Failed", "On Hold", "No Show", "Cancelled"] as const;
export type RoundResult = (typeof ROUND_RESULTS)[number];

/** A row exactly as it is stored in / returned from Supabase. */
export interface InterviewRound {
  id: string;
  application_id: string;
  user_id: string;

  round_number: number;
  round_name: string;
  round_type: RoundType;
  status: RoundStatus;
  result: RoundResult;

  scheduled_at: string | null;
  completed_at: string | null;
  interviewer_name: string | null;
  description: string | null;

  discussion_summary: string | null;
  questions_asked: string | null;
  answers_given: string | null;
  technical_topics: string | null;
  feedback_received: string | null;
  performance_notes: string | null;
  follow_up_action: string | null;

  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server actions. */
export interface InterviewRoundInput {
  round_number: string; // kept as string in the form, parsed on submit
  round_name: string;
  round_type: RoundType;
  status: RoundStatus;
  result: RoundResult;
  scheduled_at: string; // datetime-local string, or ""
  completed_at: string; // datetime-local string, or ""
  interviewer_name: string;
  description: string;
  discussion_summary: string;
  questions_asked: string;
  answers_given: string;
  technical_topics: string;
  feedback_received: string;
  performance_notes: string;
  follow_up_action: string;
}

export function emptyInterviewRoundInput(nextRoundNumber: number): InterviewRoundInput {
  return {
    round_number: String(nextRoundNumber),
    round_name: "",
    round_type: "Virtual",
    status: "Not Scheduled",
    result: "Pending",
    scheduled_at: "",
    completed_at: "",
    interviewer_name: "",
    description: "",
    discussion_summary: "",
    questions_asked: "",
    answers_given: "",
    technical_topics: "",
    feedback_received: "",
    performance_notes: "",
    follow_up_action: "",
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

export function interviewRoundToInput(round: InterviewRound): InterviewRoundInput {
  return {
    round_number: String(round.round_number),
    round_name: round.round_name,
    round_type: round.round_type,
    status: round.status,
    result: round.result,
    scheduled_at: toDatetimeLocal(round.scheduled_at),
    completed_at: toDatetimeLocal(round.completed_at),
    interviewer_name: round.interviewer_name ?? "",
    description: round.description ?? "",
    discussion_summary: round.discussion_summary ?? "",
    questions_asked: round.questions_asked ?? "",
    answers_given: round.answers_given ?? "",
    technical_topics: round.technical_topics ?? "",
    feedback_received: round.feedback_received ?? "",
    performance_notes: round.performance_notes ?? "",
    follow_up_action: round.follow_up_action ?? "",
  };
}
