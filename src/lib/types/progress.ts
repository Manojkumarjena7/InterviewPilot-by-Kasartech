export const PROGRESS_STAGES = [
  "Applied",
  "HR Call",
  "Assessment",
  "L1",
  "L2",
  "L3",
  "Manager Round",
  "HR Round",
  "Offer",
  "Joined",
  "Rejected",
  "Withdrawn",
] as const;
export type ProgressStage = (typeof PROGRESS_STAGES)[number];

/** A row exactly as it is stored in / returned from Supabase. Immutable once inserted. */
export interface ProgressEntry {
  id: string;
  application_id: string;
  user_id: string;
  stage: ProgressStage;
  created_at: string;
}
