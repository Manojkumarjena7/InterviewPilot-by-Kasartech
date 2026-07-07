"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateFollowUpInput,
  hasFollowUpErrors,
  toFollowUpRow,
  type FollowUpFieldErrors,
} from "@/lib/validations/followUp";
import type { FollowUpInput } from "@/lib/types/followUp";

export type FollowUpActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: FollowUpFieldErrors };

export async function createFollowUp(
  applicationId: string,
  input: FollowUpInput
): Promise<FollowUpActionResult> {
  const fieldErrors = validateFollowUpInput(input);
  if (hasFollowUpErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  const { error } = await supabase.from("application_follow_ups").insert({
    ...toFollowUpRow(input),
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("createFollowUp failed:", error.message);
    return { success: false, message: "Could not save the follow-up. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateFollowUp(
  followUpId: string,
  applicationId: string,
  input: FollowUpInput
): Promise<FollowUpActionResult> {
  const fieldErrors = validateFollowUpInput(input);
  if (hasFollowUpErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("application_follow_ups")
    .update(toFollowUpRow(input))
    .eq("id", followUpId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateFollowUp failed:", error.message);
    return { success: false, message: "Could not update the follow-up. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Follow-up not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteFollowUp(
  followUpId: string,
  applicationId: string
): Promise<FollowUpActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("application_follow_ups")
    .delete()
    .eq("id", followUpId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteFollowUp failed:", error.message);
    return { success: false, message: "Could not delete the follow-up. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
