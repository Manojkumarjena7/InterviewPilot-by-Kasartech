"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateApplicationDocumentInput,
  hasDocumentErrors,
  toApplicationDocumentRow,
  type DocumentFieldErrors,
} from "@/lib/validations/document";
import type { ApplicationDocumentInput } from "@/lib/types/document";

export type DocumentActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: DocumentFieldErrors };

export async function createApplicationDocument(
  applicationId: string,
  input: ApplicationDocumentInput
): Promise<DocumentActionResult> {
  const fieldErrors = validateApplicationDocumentInput(input);
  if (hasDocumentErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) return { success: false, message: "Application not found." };

  const { error } = await supabase.from("application_documents").insert({
    ...toApplicationDocumentRow(input),
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("createApplicationDocument failed:", error.message);
    return { success: false, message: "Could not save the document. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function updateApplicationDocument(
  documentId: string,
  applicationId: string,
  input: ApplicationDocumentInput
): Promise<DocumentActionResult> {
  const fieldErrors = validateApplicationDocumentInput(input);
  if (hasDocumentErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("application_documents")
    .update(toApplicationDocumentRow(input))
    .eq("id", documentId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateApplicationDocument failed:", error.message);
    return { success: false, message: "Could not update the document. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Document not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function deleteApplicationDocument(
  documentId: string,
  applicationId: string
): Promise<DocumentActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("application_documents")
    .delete()
    .eq("id", documentId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteApplicationDocument failed:", error.message);
    return { success: false, message: "Could not delete the document. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
