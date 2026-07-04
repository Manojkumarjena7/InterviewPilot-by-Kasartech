import { createClient } from "@/lib/supabase/server";
import type { TimelineEvent } from "@/lib/types/timeline";

/**
 * Fetches all timeline events for one application, in chronological order
 * (oldest first, matching the "chronological timeline" requirement).
 * RLS scopes this to the current user automatically.
 */
export async function getTimelineEvents(applicationId: string): Promise<TimelineEvent[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("timeline_events")
    .select("*")
    .eq("application_id", applicationId)
    .order("event_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Could not load the timeline: ${error.message}`);
  }

  return data ?? [];
}
