import { createClient } from "@/lib/supabase/server";
import type { Note } from "@/lib/types/note";

/**
 * Fetches all notes for one application, most-recently-updated first —
 * so a note you keep coming back to and editing stays near the top.
 * RLS scopes this to the current user automatically.
 */
export async function getNotes(applicationId: string): Promise<Note[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_notes")
    .select("*")
    .eq("application_id", applicationId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load notes: ${error.message}`);
  }

  return data ?? [];
}
