"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

interface ConfirmDeleteButtonProps {
  confirmMessage: string;
  onDelete: () => Promise<{ success: true } | { success: false; message: string }>;
  label?: string;
}

/**
 * Shared by TimelineSection, NotesSection, and AttachmentsSection so the
 * confirm → pending → inline-error pattern (already established by
 * DeleteApplicationButton in Module 1) isn't copy-pasted three more times.
 */
export function ConfirmDeleteButton({
  confirmMessage,
  onDelete,
  label = "Delete",
}: ConfirmDeleteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!window.confirm(confirmMessage)) return;

    setError(null);
    startTransition(async () => {
      const result = await onDelete();
      if (!result.success) {
        setError(result.message);
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Button variant="danger" onClick={handleClick} disabled={isPending}>
        {isPending && <Spinner className="mr-2" />}
        {isPending ? "Deleting…" : label}
      </Button>
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
