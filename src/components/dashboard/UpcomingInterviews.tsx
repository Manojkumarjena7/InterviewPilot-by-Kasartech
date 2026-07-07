import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { UpcomingInterview } from "@/lib/data/schedule";
import { formatTimestampDate, formatTime } from "@/lib/utils/format";

export function UpcomingInterviews({ interviews }: { interviews: UpcomingInterview[] }) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-gray-900">Upcoming Interviews</h2>
      {interviews.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          No upcoming interviews scheduled.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <Th>Company</Th>
                <Th>Role</Th>
                <Th>Round</Th>
                <Th>Type</Th>
                <Th>Date</Th>
                <Th>Time</Th>
                <Th>Status</Th>
                <Th className="text-right">Action</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {interviews.map((interview) => (
                <tr key={interview.round_id}>
                  <Td className="font-medium text-gray-900">{interview.company_name}</Td>
                  <Td>{interview.job_role}</Td>
                  <Td>{interview.round_name}</Td>
                  <Td>{interview.round_type}</Td>
                  <Td>{formatTimestampDate(interview.scheduled_at)}</Td>
                  <Td>{formatTime(interview.scheduled_at)}</Td>
                  <Td>{interview.status}</Td>
                  <Td className="text-right">
                    <Link href={`/applications/${interview.application_id}`}>
                      <Button variant="secondary">Open</Button>
                    </Link>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 ${className}`}
    >
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-middle text-gray-700 ${className}`}>{children}</td>;
}
