import { createClient } from "@/lib/supabase/server";
import type { RoundType, RoundStatus } from "@/lib/types/round";

/**
 * One scheduled interview round, with just enough application context for
 * the Dashboard to display it. Deliberately NOT a new table — this reads
 * directly from Module 3's interview_rounds, exactly as the spec requires
 * ("do not create a duplicate interview scheduling table").
 */
export interface UpcomingInterview {
  round_id: string;
  application_id: string;
  company_name: string;
  job_role: string;
  round_name: string;
  round_type: RoundType;
  status: RoundStatus;
  scheduled_at: string;
}

/**
 * Fetches scheduled interview rounds that are still upcoming (scheduled_at
 * in the future), soonest first, across all of the user's applications.
 * Rounds whose scheduled time has already passed but were never marked
 * Completed/Cancelled are excluded here — they're stale, not "upcoming" —
 * they still show up wherever the individual application's Rounds tab
 * lists all rounds regardless of date.
 */
export async function getUpcomingInterviews(limit = 10): Promise<UpcomingInterview[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("interview_rounds")
    .select(
      "id, application_id, round_name, round_type, status, scheduled_at, applications(company_name, job_role)"
    )
    .eq("status", "Scheduled")
    .not("scheduled_at", "is", null)
    .gte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Could not load upcoming interviews: ${error.message}`);
  }

  return (data ?? []).map((row: any) => ({
    round_id: row.id,
    application_id: row.application_id,
    company_name: row.applications?.company_name ?? "—",
    job_role: row.applications?.job_role ?? "—",
    round_name: row.round_name,
    round_type: row.round_type,
    status: row.status,
    scheduled_at: row.scheduled_at,
  }));
}
