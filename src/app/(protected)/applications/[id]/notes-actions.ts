"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateNoteInput,
  hasNoteErrors,
  toNoteRow,
  type NoteFieldErrors,
} from "@/lib/validations/note";
import type { NoteInput } from "@/lib/types/note";

export type NoteActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: NoteFieldErrors };

export async function createNote(
  applicationId: string,
  input: NoteInput
): Promise<NoteActionResult> {
  const fieldErrors = validateNoteInput(input);
  if (hasNoteErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  const { error } = await supabase.from("application_notes").insert({
    ...toNoteRow(input),
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("createNote failed:", error.message);
    return { success: false, message: "Could not save the note. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function updateNote(
  noteId: string,
  applicationId: string,
  input: NoteInput
): Promise<NoteActionResult> {
  const fieldErrors = validateNoteInput(input);
  if (hasNoteErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("application_notes")
    .update(toNoteRow(input))
    .eq("id", noteId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateNote failed:", error.message);
    return { success: false, message: "Could not update the note. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Note not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function deleteNote(
  noteId: string,
  applicationId: string
): Promise<NoteActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("application_notes")
    .delete()
    .eq("id", noteId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteNote failed:", error.message);
    return { success: false, message: "Could not delete the note. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
