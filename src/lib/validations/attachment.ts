import {
  MAX_ATTACHMENT_SIZE_BYTES,
  isSupportedAttachmentType,
  getFileExtension,
} from "@/lib/types/attachment";

/**
 * Validates a File before upload. Runs both client-side (instant feedback,
 * before spending time on an upload that will fail) and inside the
 * `uploadAttachment` Server Action (source of truth — the client check is
 * only a convenience, never trusted on its own).
 *
 * Returns an error message, or null when the file is valid.
 */
export function validateAttachmentFile(file: File): string | null {
  if (!file || file.size === 0) {
    return "Select a file to upload.";
  }

  if (!isSupportedAttachmentType(file.name)) {
    const ext = getFileExtension(file.name);
    return ext
      ? `".${ext}" files are not supported. Allowed: PDF, DOCX, TXT, PNG, JPG, WEBP, MP3, WAV.`
      : "This file type is not supported.";
  }

  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    const maxMb = Math.round(MAX_ATTACHMENT_SIZE_BYTES / (1024 * 1024));
    return `File is too large (max ${maxMb} MB).`;
  }

  return null;
}

/** Builds a storage-safe file name: keeps the extension, strips unsafe characters. */
export function sanitizeFileName(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  const base = lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
  const ext = lastDot > 0 ? fileName.slice(lastDot) : "";
  const safeBase = base.replace(/[^a-zA-Z0-9-_]+/g, "-").slice(0, 100) || "file";
  return `${safeBase}${ext.toLowerCase()}`;
}
