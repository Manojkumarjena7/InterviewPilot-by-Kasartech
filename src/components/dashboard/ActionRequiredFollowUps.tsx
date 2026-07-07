import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { ActionRequiredFollowUp } from "@/lib/data/followUps";
import { isOverdue } from "@/lib/types/followUp";
import { formatTimestampDate, formatTime } from "@/lib/utils/format";

export function ActionRequiredFollowUps({ followUps }: { followUps: ActionRequiredFollowUp[] }) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-gray-900">Action Required</h2>
      {followUps.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          No pending follow-ups. All caught up.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <Th>Company</Th>
                <Th>Role</Th>
                <Th>Type</Th>
                <Th>Title</Th>
                <Th>Due Date/Time</Th>
                <Th>Status</Th>
                <Th className="text-right">Action</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {followUps.map((followUp) => {
                const statusBgClass = isOverdue(followUp)
                  ? "bg-red-50 text-red-700"
                  : "bg-white text-gray-700";
                return (
                  <tr key={followUp.id} className={statusBgClass}>
                    <Td className="font-medium text-gray-900">{followUp.company_name}</Td>
                    <Td>{followUp.job_role}</Td>
                    <Td>{followUp.follow_up_type}</Td>
                    <Td>{followUp.title}</Td>
                    <Td>
                      {formatTimestampDate(followUp.due_at)} {formatTime(followUp.due_at)}
                    </Td>
                    <Td>
                      {isOverdue(followUp) ? (
                        <span className="rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-800">
                          Overdue
                        </span>
                      ) : (
                        <span>{followUp.status}</span>
                      )}
                    </Td>
                    <Td className="text-right">
                      <Link href={`/applications/${followUp.application_id}`}>
                        <Button variant="secondary">Open</Button>
                      </Link>
                    </Td>
                  </tr>
                );
              })}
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
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}
