"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { InterviewRound } from "@/lib/types/round";
import { formatDateTime } from "@/lib/utils/format";
import { Calendar, Users, MessageSquare, Plus } from "lucide-react";

interface RoundsSectionProps {
  applicationId: string;
  rounds: InterviewRound[];
}

export function RoundsSection({ applicationId, rounds }: RoundsSectionProps) {
  const router = useRouter();

  if (rounds.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
          <Users className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-600">No interview rounds yet</p>
          <p className="text-xs text-neutral-500">Record interview rounds as you progress through the hiring process</p>
        </div>
        <Button disabled className="gap-2" fullWidth>
          <Plus className="h-4 w-4" />
          Add Round
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {rounds.map((round) => (
          <Card key={round.id}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-semibold text-neutral-900">{round.round_name}</h3>
                    <Badge variant="primary" size="sm">{round.round_type}</Badge>
                    <Badge variant="secondary" size="sm">{round.status}</Badge>
                  </div>
                  {round.result && (
                    <Badge variant={round.result === "Passed" ? "success" : round.result === "Failed" ? "danger" : "warning"} size="sm">
                      {round.result}
                    </Badge>
                  )}
                </div>
              </div>

              {round.scheduled_at && (
                <div className="mb-4 p-4 rounded-lg bg-neutral-50">
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateTime(round.scheduled_at)}</span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {round.interviewer_name && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Interviewer</p>
                    <p className="text-sm text-neutral-700 mt-1">{round.interviewer_name}</p>
                  </div>
                )}

                {round.discussion_summary && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Discussion</p>
                    <p className="text-sm text-neutral-700 mt-1 whitespace-pre-wrap">{round.discussion_summary}</p>
                  </div>
                )}

                {round.follow_up_action && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Follow-up Required</p>
                    <p className="text-sm text-amber-900 mt-1">{round.follow_up_action}</p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button disabled variant="outline" fullWidth className="gap-2">
        <Plus className="h-4 w-4" />
        Add Round
      </Button>
    </div>
  );
}
