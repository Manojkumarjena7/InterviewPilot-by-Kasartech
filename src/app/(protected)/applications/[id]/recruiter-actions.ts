"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import {
  validateRecruiterInput,
  hasRecruiterErrors,
  toRecruiterRow,
  type RecruiterFieldErrors,
} from "@/lib/validations/recruiter";
import type { RecruiterInput } from "@/lib/types/recruiter";

export type RecruiterActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: RecruiterFieldErrors };

export async function updateRecruiterInfo(
  applicationId: string,
  input: RecruiterInput
): Promise<RecruiterActionResult> {
  const fieldErrors = validateRecruiterInput(input);
  if (hasRecruiterErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("applications")
    .update(toRecruiterRow(input))
    .eq("id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateRecruiterInfo failed:", error.message);
    return { success: false, message: "Could not save recruiter details. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Application not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
