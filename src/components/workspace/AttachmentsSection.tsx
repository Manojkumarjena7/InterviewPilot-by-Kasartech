"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Attachment } from "@/lib/types/attachment";
import { deleteAttachment } from "@/app/(protected)/applications/[id]/attachments-actions";
import { formatDateTime } from "@/lib/utils/format";
import { FileIcon, Download, Trash2, Plus } from "lucide-react";

interface AttachmentsSectionProps {
  applicationId: string;
  attachments: Attachment[];
}

export function AttachmentsSection({ applicationId, attachments }: AttachmentsSectionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDeleteAttachment(attachmentId: string) {
    setError(null);
    startTransition(async () => {
      const result = await deleteAttachment(attachmentId, applicationId);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  if (attachments.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
          <FileIcon className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-600">No attachments yet</p>
          <p className="text-xs text-neutral-500">Upload documents, PDFs, or files related to this application</p>
        </div>
        <Button disabled className="gap-2" fullWidth>
          <Plus className="h-4 w-4" />
          Upload File
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-3">
          <p className="text-sm font-medium text-danger-800">{error}</p>
        </div>
      )}

      <div className="space-y-3">
        {attachments.map((attachment) => (
          <Card key={attachment.id}>
            <div className="p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 flex-shrink-0">
                    <FileIcon className="h-5 w-5 text-neutral-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">{attachment.file_name}</p>
                    <p className="text-xs text-neutral-500">{formatDateTime(attachment.uploaded_at)}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="ghost" size="sm" disabled>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => handleDeleteAttachment(attachment.id)}
                    disabled={isPending}
                    variant="ghost"
                    size="sm"
                  >
                    <Trash2 className="h-4 w-4 text-danger-600" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
