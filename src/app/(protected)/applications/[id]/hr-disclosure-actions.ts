"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateHrDisclosureInput,
  hasHrDisclosureErrors,
  toHrDisclosureRow,
  type HrDisclosureFieldErrors,
} from "@/lib/validations/hrDisclosure";
import type { HrDisclosureInput } from "@/lib/types/hrDisclosure";

export type HrDisclosureActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: HrDisclosureFieldErrors };

/**
 * Creates or updates the single "What I Told HR" record for an application.
 * Uses upsert on the application_id unique constraint so the caller never
 * needs to know whether a row already exists.
 */
export async function saveHrDisclosure(
  applicationId: string,
  input: HrDisclosureInput
): Promise<HrDisclosureActionResult> {
  const fieldErrors = validateHrDisclosureInput(input);
  if (hasHrDisclosureErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  const { error } = await supabase.from("application_hr_disclosures").upsert(
    {
      ...toHrDisclosureRow(input),
      application_id: applicationId,
      user_id: user.id,
    },
    { onConflict: "application_id" }
  );

  if (error) {
    console.error("saveHrDisclosure failed:", error.message);
    return { success: false, message: "Could not save these details. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
