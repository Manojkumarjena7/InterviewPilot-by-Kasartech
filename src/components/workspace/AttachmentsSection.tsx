"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { ConfirmDeleteButton } from "@/components/workspace/ConfirmDeleteButton";
import { validateAttachmentFile } from "@/lib/validations/attachment";
import type { Attachment } from "@/lib/types/attachment";
import {
  uploadAttachment,
  deleteAttachment,
  getAttachmentUrl,
} from "@/app/(protected)/applications/[id]/attachments-actions";
import { formatDateTime } from "@/lib/utils/format";

const ACCEPT = ".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp,.mp3,.wav";

interface AttachmentsSectionProps {
  applicationId: string;
  attachments: Attachment[];
}

export function AttachmentsSection({ applicationId, attachments }: AttachmentsSectionProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, startUploadTransition] = useTransition();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setUploadError(null);
    if (file) {
      const error = validateAttachmentFile(file);
      if (error) {
        setUploadError(error);
        setSelectedFile(null);
        e.target.value = "";
        return;
      }
    }
    setSelectedFile(file);
  }

  function handleUpload() {
    if (!selectedFile) return;
    setUploadError(null);

    const formData = new FormData();
    formData.set("file", selectedFile);

    startUploadTransition(async () => {
      const result = await uploadAttachment(applicationId, formData);
      if (!result.success) {
        setUploadError(result.message);
        return;
      }
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            onChange={handleFileChange}
            disabled={isUploading}
            aria-label="Choose a file to upload"
            className="text-sm text-gray-700 file:mr-3 file:rounded-md file:border file:border-gray-300 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gray-800 hover:file:bg-gray-50"
          />
          <Button onClick={handleUpload} disabled={!selectedFile || isUploading}>
            {isUploading && <Spinner className="mr-2" />}
            {isUploading ? "Uploading…" : "Upload"}
          </Button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          PDF, DOCX, TXT, PNG, JPG, WEBP, MP3, or WAV — up to 10 MB.
        </p>
        {uploadError && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {uploadError}
          </p>
        )}
      </Card>

      {attachments.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No attachments yet. Upload a resume, job description, screenshot, offer letter, or
          recording.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {attachments.map((attachment) => (
            <AttachmentRow
              key={attachment.id}
              applicationId={applicationId}
              attachment={attachment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AttachmentRow({
  applicationId,
  attachment,
}: {
  applicationId: string;
  attachment: Attachment;
}) {
  const router = useRouter();
  const [actionError, setActionError] = useState<string | null>(null);
  const [isOpening, startOpenTransition] = useTransition();
  const [isDownloading, startDownloadTransition] = useTransition();

  function openFile(download: boolean) {
    setActionError(null);
    // Open the tab synchronously (inside the click handler) so browsers
    // don't block it as a popup; fill in the real URL once it's signed.
    const tab = download ? null : window.open("", "_blank");

    const startTransitionFn = download ? startDownloadTransition : startOpenTransition;
    startTransitionFn(async () => {
      const result = await getAttachmentUrl(attachment.id, applicationId, download);
      if (!result.success) {
        setActionError(result.message);
        tab?.close();
        return;
      }
      if (download) {
        window.location.assign(result.url);
      } else if (tab) {
        tab.location.href = result.url;
      }
    });
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-sm font-medium text-gray-900">{attachment.file_name}</p>
          <p className="text-xs text-gray-500">
            {attachment.file_type} · Uploaded {formatDateTime(attachment.uploaded_at)}
          </p>
          {actionError && (
            <p className="mt-1 text-xs text-red-600" role="alert">
              {actionError}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" onClick={() => openFile(false)} disabled={isOpening}>
            {isOpening && <Spinner className="mr-2" />}
            Preview
          </Button>
          <Button variant="secondary" onClick={() => openFile(true)} disabled={isDownloading}>
            {isDownloading && <Spinner className="mr-2" />}
            Download
          </Button>
          <ConfirmDeleteButton
            confirmMessage={`Delete "${attachment.file_name}"? This cannot be undone.`}
            onDelete={async () => {
              const result = await deleteAttachment(attachment.id, applicationId);
              if (result.success) router.refresh();
              return result;
            }}
          />
        </div>
      </div>
    </Card>
  );
}
