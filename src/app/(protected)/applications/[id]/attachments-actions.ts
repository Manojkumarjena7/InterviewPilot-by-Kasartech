"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import { validateAttachmentFile, sanitizeFileName } from "@/lib/validations/attachment";

const BUCKET = "attachments";

export type AttachmentActionResult =
  | { success: true }
  | { success: false; message: string };

export async function uploadAttachment(
  applicationId: string,
  formData: FormData
): Promise<AttachmentActionResult> {
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { success: false, message: "No file was provided." };
  }

  const fileError = validateAttachmentFile(file);
  if (fileError) {
    return { success: false, message: fileError };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  // Path convention "<user_id>/<application_id>/<uuid>-<name>" is what the
  // Storage RLS policies check against (see migrations/002), so this format
  // must not change without updating those policies too.
  const storagePath = `${user.id}/${applicationId}/${randomUUID()}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type || undefined, upsert: false });

  if (uploadError) {
    console.error("uploadAttachment storage upload failed:", uploadError.message);
    return { success: false, message: "Could not upload the file. Please try again." };
  }

  const { error: insertError } = await supabase.from("application_attachments").insert({
    application_id: applicationId,
    user_id: user.id,
    file_name: file.name,
    file_type: file.type || "application/octet-stream",
    storage_path: storagePath,
  });

  if (insertError) {
    console.error("uploadAttachment metadata insert failed:", insertError.message);
    // Roll back the uploaded object so we don't leave an orphaned file with
    // no matching database row (the reverse of the cascade-delete problem).
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return { success: false, message: "Could not save the file. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function deleteAttachment(
  attachmentId: string,
  applicationId: string
): Promise<AttachmentActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data: attachment, error: fetchError } = await supabase
    .from("application_attachments")
    .select("storage_path")
    .eq("id", attachmentId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    console.error("deleteAttachment lookup failed:", fetchError.message);
    return { success: false, message: "Could not delete the file. Please try again." };
  }
  if (!attachment) {
    return { success: false, message: "Attachment not found." };
  }

  // Delete the database row first: if this fails, we bail out before
  // touching Storage, so the metadata row and the file stay in sync. If the
  // row delete succeeds but the storage remove below fails, the row is
  // already gone and the file becomes an orphan (rare — logged for cleanup).
  const { error: deleteRowError } = await supabase
    .from("application_attachments")
    .delete()
    .eq("id", attachmentId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (deleteRowError) {
    console.error("deleteAttachment row delete failed:", deleteRowError.message);
    return { success: false, message: "Could not delete the file. Please try again." };
  }

  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([attachment.storage_path]);

  if (storageError) {
    console.error(
      `deleteAttachment: DB row removed but storage object may be orphaned (${attachment.storage_path}):`,
      storageError.message
    );
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

/**
 * Generates a short-lived signed URL for previewing/downloading one
 * attachment. Called on demand (not pre-generated at page load) so a stale
 * page never holds a long-lived link to a private file.
 */
export async function getAttachmentUrl(
  attachmentId: string,
  applicationId: string,
  download: boolean
): Promise<{ success: true; url: string } | { success: false; message: string }> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data: attachment, error: fetchError } = await supabase
    .from("application_attachments")
    .select("storage_path, file_name")
    .eq("id", attachmentId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError || !attachment) {
    return { success: false, message: "Attachment not found." };
  }

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(
      attachment.storage_path,
      300, // 5 minutes — long enough to open/download, short enough to limit exposure
      download ? { download: attachment.file_name } : undefined
    );

  if (error || !data) {
    console.error("getAttachmentUrl signing failed:", error?.message);
    return { success: false, message: "Could not open the file. Please try again." };
  }

  return { success: true, url: data.signedUrl };
}

/**
 * Deletes every stored file for one application. Called from
 * DeleteApplicationButton right before the application row itself is
 * deleted — the database rows (application_attachments included) cascade
 * automatically via FK, but the underlying Storage objects are a separate
 * service and are NOT covered by that cascade, so they must be cleaned up
 * explicitly or they become permanently orphaned, unreachable storage.
 */
export async function deleteAllAttachmentsForApplication(
  applicationId: string
): Promise<AttachmentActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data: rows, error: fetchError } = await supabase
    .from("application_attachments")
    .select("storage_path")
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (fetchError) {
    console.error("deleteAllAttachmentsForApplication lookup failed:", fetchError.message);
    return { success: false, message: "Could not clean up attached files." };
  }

  if (!rows || rows.length === 0) {
    return { success: true };
  }

  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove(rows.map((r) => r.storage_path));

  if (storageError) {
    console.error("deleteAllAttachmentsForApplication storage remove failed:", storageError.message);
    return { success: false, message: "Could not remove all attached files." };
  }

  // Rows themselves will also cascade-delete when the application row is
  // deleted next; no need to delete them here.
  return { success: true };
}
