/** A row exactly as it is stored in / returned from Supabase. */
export interface Attachment {
  id: string;
  application_id: string;
  user_id: string;
  file_name: string;
  file_type: string;
  storage_path: string;
  uploaded_at: string;
}

/**
 * Supported file types, per the Module 2 spec: PDF, DOCX, TXT, PNG, JPG,
 * WEBP, MP3, WAV. Keyed by file extension (lowercase, no dot) so both the
 * client (accept attribute, instant feedback) and the server action
 * (source of truth) can validate against the exact same list.
 */
export const SUPPORTED_ATTACHMENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  mp3: "audio/mpeg",
  wav: "audio/wav",
};

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getFileExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? (parts.pop() as string) : "";
}

export function isSupportedAttachmentType(fileName: string): boolean {
  return getFileExtension(fileName) in SUPPORTED_ATTACHMENT_TYPES;
}
