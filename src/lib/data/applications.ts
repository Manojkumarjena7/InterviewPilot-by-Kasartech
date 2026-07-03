import { createClient } from "@/lib/supabase/server";
import type { Application } from "@/lib/types/application";

/**
 * Fetches all applications belonging to the signed-in user, newest first.
 * RLS scopes this to the current user automatically, but callers must
 * still be inside an authenticated route (enforced by middleware +
 * the (protected) layout).
 *
 * Throws on a real Postgres/network error so the nearest error.tsx
 * boundary can render a retry UI — this is a genuine failure, not an
 * empty result.
 */
export async function getApplications(): Promise<Application[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("date_applied", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load applications: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Fetches a single application by id. Returns null if it doesn't exist
 * or doesn't belong to the current user (RLS makes those indistinguishable,
 * which is the correct, safe behavior).
 */
export async function getApplicationById(id: string): Promise<Application | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load the application: ${error.message}`);
  }

  return data;
}
