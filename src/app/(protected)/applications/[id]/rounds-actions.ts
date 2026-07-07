"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateInterviewRoundInput,
  hasRoundErrors,
  toInterviewRoundRow,
  type RoundFieldErrors,
} from "@/lib/validations/round";
import type { InterviewRoundInput } from "@/lib/types/round";

export type RoundActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: RoundFieldErrors };

/** Postgres unique_violation. Used to give a friendly message when two rounds collide on round_number. */
const UNIQUE_VIOLATION = "23505";

export async function createInterviewRound(
  applicationId: string,
  input: InterviewRoundInput
): Promise<RoundActionResult> {
  const fieldErrors = validateInterviewRoundInput(input);
  if (hasRoundErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  const { error } = await supabase.from("interview_rounds").insert({
    ...toInterviewRoundRow(input),
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("createInterviewRound failed:", error.message);
    if (error.code === UNIQUE_VIOLATION) {
      return {
        success: false,
        message: "Round number already in use for this application.",
        fieldErrors: { round_number: "Already used by another round." },
      };
    }
    return { success: false, message: "Could not save the round. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function updateInterviewRound(
  roundId: string,
  applicationId: string,
  input: InterviewRoundInput
): Promise<RoundActionResult> {
  const fieldErrors = validateInterviewRoundInput(input);
  if (hasRoundErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("interview_rounds")
    .update(toInterviewRoundRow(input))
    .eq("id", roundId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateInterviewRound failed:", error.message);
    if (error.code === UNIQUE_VIOLATION) {
      return {
        success: false,
        message: "Round number already in use for this application.",
        fieldErrors: { round_number: "Already used by another round." },
      };
    }
    return { success: false, message: "Could not update the round. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Round not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function deleteInterviewRound(
  roundId: string,
  applicationId: string
): Promise<RoundActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("interview_rounds")
    .delete()
    .eq("id", roundId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteInterviewRound failed:", error.message);
    return { success: false, message: "Could not delete the round. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
