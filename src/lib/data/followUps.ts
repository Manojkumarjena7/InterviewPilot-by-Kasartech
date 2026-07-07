import { createClient } from "@/lib/supabase/server";
import type { FollowUp, FollowUpType, FollowUpStatus } from "@/lib/types/followUp";

/** Fetches all follow-ups for one application, soonest due first (any status). */
export async function getFollowUps(applicationId: string): Promise<FollowUp[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_follow_ups")
    .select("*")
    .eq("application_id", applicationId)
    .order("due_at", { ascending: true });

  if (error) {
    throw new Error(`Could not load follow-ups: ${error.message}`);
  }

  return data ?? [];
}

/** One pending follow-up, with just enough application context for the Dashboard to display. */
export interface ActionRequiredFollowUp {
  id: string;
  application_id: string;
  company_name: string;
  job_role: string;
  follow_up_type: FollowUpType;
  title: string;
  due_at: string;
  status: FollowUpStatus;
}

/**
 * Fetches pending follow-ups across all of the user's applications for the
 * Dashboard's "Action Required" section, ordered by due_at ascending.
 * Since overdue due_at values are always chronologically earlier than
 * not-yet-due ones, a plain ascending sort already puts overdue items
 * first, then the nearest upcoming ones next — no separate "overdue"
 * sort key is needed.
 */
export async function getActionRequiredFollowUps(limit = 10): Promise<ActionRequiredFollowUp[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_follow_ups")
    .select(
      "id, application_id, follow_up_type, title, due_at, status, applications(company_name, job_role)"
    )
    .eq("status", "Pending")
    .order("due_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Could not load follow-ups: ${error.message}`);
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    application_id: row.application_id,
    company_name: row.applications?.company_name ?? "—",
    job_role: row.applications?.job_role ?? "—",
    follow_up_type: row.follow_up_type,
    title: row.title,
    due_at: row.due_at,
    status: row.status,
  }));
}
