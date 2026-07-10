"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { ProgressEntry } from "@/lib/types/progress";
import { addProgressEntry } from "@/app/(protected)/applications/[id]/progress-actions";
import { formatDateTime } from "@/lib/utils/format";
import { CheckCircle, Clock, TrendingUp } from "lucide-react";

interface ProgressSectionProps {
  applicationId: string;
  history: ProgressEntry[];
}

export function ProgressSection({ applicationId, history }: ProgressSectionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const stages = [
    { label: "Applied", icon: Clock },
    { label: "Recruiter Screen", icon: TrendingUp },
    { label: "Interviewing", icon: TrendingUp },
    { label: "Offer", icon: CheckCircle },
  ];

  const currentStage = history[0]?.stage ?? null;

  function handleAddStage(stage: string) {
    if (stage === currentStage) {
      setError("This stage is already recorded.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await addProgressEntry(applicationId, stage as any);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Current Stage */}
      {currentStage && (
        <Card className="border-primary-200 bg-primary-50">
          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">
              Current Stage
            </p>
            <p className="mt-2 text-2xl font-bold text-primary-900">{currentStage}</p>
            <p className="mt-1 text-xs text-primary-700">
              Since {formatDateTime(history[0]!.created_at)}
            </p>
          </div>
        </Card>
      )}

      {/* Stage Buttons */}
      <Card>
        <div className="border-b border-neutral-200 px-6 py-4">
          <h3 className="text-base font-semibold text-neutral-900">Update Stage</h3>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {error && (
              <div className="rounded-lg border border-danger-200 bg-danger-50 p-3">
                <p className="text-sm font-medium text-danger-800">{error}</p>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stages.map((stage) => {
                const Icon = stage.icon;
                const isActive = stage.label === currentStage;
                return (
                  <Button
                    key={stage.label}
                    onClick={() => handleAddStage(stage.label)}
                    disabled={isPending || isActive}
                    variant={isActive ? "primary" : "outline"}
                    className="justify-start gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {stage.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* History Timeline */}
      {history.length > 0 && (
        <Card>
          <div className="border-b border-neutral-200 px-6 py-4">
            <h3 className="text-base font-semibold text-neutral-900">Progress History</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {history.map((entry, index) => (
                <div key={entry.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100">
                      <CheckCircle className="h-4 w-4 text-primary-600" />
                    </div>
                    {index < history.length - 1 && (
                      <div className="mt-2 h-8 w-0.5 bg-neutral-200" />
                    )}
                  </div>
                  <div className="pt-1">
                    <p className="font-medium text-neutral-900">{entry.stage}</p>
                    <p className="text-xs text-neutral-500">{formatDateTime(entry.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
