import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { UpcomingInterview } from "@/lib/data/schedule";
import { formatTimestampDate, formatTime } from "@/lib/utils/format";

export function NextInterviewCard({ interview }: { interview: UpcomingInterview | null }) {
  if (!interview) {
    return (
      <Card>
        <p className="text-sm font-medium text-gray-500">Next Interview</p>
        <p className="mt-1 text-sm text-gray-500">No interview scheduled.</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500">Next Interview</p>
          <p className="mt-1 text-base font-semibold text-gray-900">
            {interview.round_name} — {interview.company_name}
          </p>
          <p className="text-sm text-gray-600">{interview.job_role}</p>
          <p className="mt-1 text-sm text-gray-500">
            {formatTimestampDate(interview.scheduled_at)} at {formatTime(interview.scheduled_at)}
          </p>
        </div>
        <Link href={`/applications/${interview.application_id}`}>
          <Button variant="secondary">Open workspace</Button>
        </Link>
      </div>
    </Card>
  );
}
