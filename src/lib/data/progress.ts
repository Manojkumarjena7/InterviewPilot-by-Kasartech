import { createClient } from "@/lib/supabase/server";
import type { ProgressEntry } from "@/lib/types/progress";

/**
 * Fetches the full progress history for one application, newest first.
 * The current stage is simply history[0] — there is no separate "current
 * stage" column anywhere (see migrations/003 for why).
 */
export async function getProgressHistory(applicationId: string): Promise<ProgressEntry[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_progress_history")
    .select("*")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load progress history: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Batched "current stage per application" lookup for the Dashboard table.
 *
 * Deliberately NOT implemented as a database view: a plain Postgres view
 * evaluates row security using the view owner's privileges unless it is
 * explicitly created with `security_invoker = true` (Postgres 15+), and
 * getting that subtlety wrong would silently bypass RLS. Querying the
 * base table directly — which is already proven to enforce RLS correctly
 * everywhere else in this app — and reducing to "latest per application"
 * in code sidesteps that risk entirely, at negligible cost for the number
 * of rows a personal tool like this will ever have.
 */
export async function getCurrentStagesForApplications(
  applicationIds: string[]
): Promise<Record<string, ProgressEntry | undefined>> {
  if (applicationIds.length === 0) return {};

  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_progress_history")
    .select("*")
    .in("application_id", applicationIds)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load interview stages: ${error.message}`);
  }

  const latestByApplication: Record<string, ProgressEntry | undefined> = {};
  for (const entry of data ?? []) {
    // Rows are ordered newest-first, so the first time we see an
    // application_id is necessarily its latest entry.
    if (!latestByApplication[entry.application_id]) {
      latestByApplication[entry.application_id] = entry;
    }
  }
  return latestByApplication;
}
