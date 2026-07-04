import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Confirms that `applicationId` refers to an application owned by `userId`
 * before any workspace child record (timeline event, note, attachment) is
 * created against it. RLS on the child tables already prevents a user
 * from ever *reading* another user's rows, but without this check a user
 * could still insert a child row whose `application_id` points at
 * someone else's application (their own `user_id` would still be on the
 * child row, so RLS wouldn't reject it) — a data-integrity inconsistency
 * even though it isn't a cross-user data leak. This closes that gap.
 */
export async function verifyApplicationOwnership(
  supabase: SupabaseClient,
  applicationId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("applications")
    .select("id")
    .eq("id", applicationId)
    .eq("user_id", userId)
    .maybeSingle();

  return !error && !!data;
}
