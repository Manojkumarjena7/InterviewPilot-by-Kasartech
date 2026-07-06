"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Select } from "@/components/ui/FormField";
import { PROGRESS_STAGES, type ProgressEntry, type ProgressStage } from "@/lib/types/progress";
import { addProgressEntry } from "@/app/(protected)/applications/[id]/progress-actions";
import { formatDateTime } from "@/lib/utils/format";

interface ProgressSectionProps {
  applicationId: string;
  history: ProgressEntry[];
}

export function ProgressSection({ applicationId, history }: ProgressSectionProps) {
  const router = useRouter();
  const currentStage = history[0]?.stage ?? null;
  const [selectedStage, setSelectedStage] = useState<ProgressStage>(currentStage ?? "Applied");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addProgressEntry(applicationId, selectedStage);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <p className="text-sm font-medium text-gray-500">Current stage</p>
        <p className="mt-1 text-lg font-semibold text-gray-900">{currentStage ?? "Not tracked yet"}</p>
        {history[0] && (
          <p className="mt-1 text-xs text-gray-500">since {formatDateTime(history[0].created_at)}</p>
        )}
      </Card>

      <form onSubmit={handleSubmit}>
        <Card className="flex flex-col gap-4">
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <Field label="Update stage" htmlFor="progress_stage">
            <div className="flex flex-wrap items-center gap-3">
              <Select
                id="progress_stage"
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value as ProgressStage)}
                className="max-w-xs"
              >
                {PROGRESS_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
              <Button type="submit" disabled={isPending}>
                {isPending && <Spinner className="mr-2" />}
                {isPending ? "Saving…" : "Update progress"}
              </Button>
            </div>
          </Field>
        </Card>
      </form>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">Progress history</h2>
        {history.length === 0 ? (
          <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            No progress recorded yet. Set the current stage above to start tracking it.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {history.map((entry) => (
              <Card key={entry.id} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{entry.stage}</span>
                <span className="text-xs text-gray-500">{formatDateTime(entry.created_at)}</span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
