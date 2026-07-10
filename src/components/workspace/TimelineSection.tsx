"use client";

import type { TimelineEvent } from "@/lib/types/timeline";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/utils/format";
import { Calendar, MessageSquare, Bell } from "lucide-react";

interface TimelineSectionProps {
  applicationId: string;
  events: TimelineEvent[];
}

export function TimelineSection({ applicationId, events }: TimelineSectionProps) {
  if (events.length === 0) {
    return (
      <Card>
        <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
          <MessageSquare className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-600">No timeline events yet</p>
          <p className="text-xs text-neutral-500">Record events as they happen in your application process</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="border-b border-neutral-200 px-6 py-4">
        <h3 className="text-base font-semibold text-neutral-900">Timeline</h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {events.map((event, index) => {
            return (
              <div key={event.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100">
                    <MessageSquare className="h-4 w-4 text-neutral-600" />
                  </div>
                  {index < events.length - 1 && (
                    <div className="mt-2 h-8 w-0.5 bg-neutral-200" />
                  )}
                </div>
                <div className="flex-1 pt-1">
                  <p className="font-medium text-neutral-900">{event.title}</p>
                  {event.description && (
                    <p className="mt-1 text-sm text-neutral-700">{event.description}</p>
                  )}
                  <p className="mt-1 text-xs text-neutral-500">{formatDateTime(event.event_date)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
