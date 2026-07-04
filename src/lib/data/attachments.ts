import { createClient } from "@/lib/supabase/server";
import type { Attachment } from "@/lib/types/attachment";

/**
 * Fetches all attachment metadata for one application, newest first.
 * This does NOT include a signed URL — those are generated on demand
 * (short-lived, per preview/download click) via the getAttachmentUrl
 * server action, so a stale page never leaks a long-lived file URL.
 */
export async function getAttachments(applicationId: string): Promise<Attachment[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_attachments")
    .select("*")
    .eq("application_id", applicationId)
    .order("uploaded_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load attachments: ${error.message}`);
  }

  return data ?? [];
}
