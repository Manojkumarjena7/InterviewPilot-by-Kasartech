"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import { validateProgressStage } from "@/lib/validations/progress";
import type { ProgressStage } from "@/lib/types/progress";

export type ProgressActionResult = { success: true } | { success: false; message: string };

/**
 * Records a new current stage for an application. This always INSERTs a
 * new row — there is no update-in-place, by design (see migrations/003):
 * the full history of stage changes is preserved permanently.
 */
export async function addProgressEntry(
  applicationId: string,
  stage: string
): Promise<ProgressActionResult> {
  const stageError = validateProgressStage(stage);
  if (stageError) {
    return { success: false, message: stageError };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  // Skip a pointless duplicate row if the requested stage is already the
  // current one (avoids cluttering the history with no-op "changes").
  const { data: latest, error: latestError } = await supabase
    .from("application_progress_history")
    .select("stage")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestError) {
    console.error("addProgressEntry lookup failed:", latestError.message);
    return { success: false, message: "Could not update progress. Please try again." };
  }
  if (latest && latest.stage === stage) {
    return { success: true };
  }

  const { error } = await supabase.from("application_progress_history").insert({
    application_id: applicationId,
    user_id: user.id,
    stage: stage as ProgressStage,
  });

  if (error) {
    console.error("addProgressEntry insert failed:", error.message);
    return { success: false, message: "Could not update progress. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
