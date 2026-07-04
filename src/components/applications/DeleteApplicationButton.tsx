"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { deleteApplication } from "@/app/(protected)/applications/actions";
import { deleteAllAttachmentsForApplication } from "@/app/(protected)/applications/[id]/attachments-actions";

interface DeleteApplicationButtonProps {
  id: string;
  companyName: string;
  /** Where to send the user after a successful delete (e.g. from the view/edit page). Omit to just refresh the current list. */
  redirectTo?: string;
}

export function DeleteApplicationButton({
  id,
  companyName,
  redirectTo,
}: DeleteApplicationButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    const confirmed = window.confirm(
      `Delete the application for "${companyName}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setError(null);
    startTransition(async () => {
      // Storage files aren't covered by the database's cascade delete (they
      // live in a separate service), so they're removed explicitly first.
      // If this fails, we still proceed with deleting the application
      // itself — a leftover orphaned file is a much smaller problem than
      // being unable to delete a record at all.
      const attachmentsResult = await deleteAllAttachmentsForApplication(id);
      if (!attachmentsResult.success) {
        console.error("Attachment cleanup before delete failed:", attachmentsResult.message);
      }

      const result = await deleteApplication(id);
      if (!result.success) {
        setError(result.message);
        return;
      }
      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Button variant="danger" onClick={handleClick} disabled={isPending}>
        {isPending && <Spinner className="mr-2" />}
        {isPending ? "Deleting…" : "Delete"}
      </Button>
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
