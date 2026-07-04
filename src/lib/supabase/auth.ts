import { createClient } from "@/lib/supabase/server";

/**
 * Returns the authenticated Supabase client + user for use inside a Server
 * Action, or an error result if the session has expired. Centralizes the
 * auth-check so timeline/notes/attachments/recruiter actions don't each
 * repeat the same getUser() + null-check block.
 */
export async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false as const,
      message: "Your session has expired. Please log in again.",
    };
  }

  return { ok: true as const, supabase, user };
}
