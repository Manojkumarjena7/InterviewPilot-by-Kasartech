import Link from "next/link";
import type { Application } from "@/lib/types/application";
import type { ProgressEntry } from "@/lib/types/progress";
import { StatusBadge } from "@/components/ui/Badge";
import { DeleteApplicationButton } from "@/components/applications/DeleteApplicationButton";
import { formatDate } from "@/lib/utils/format";

interface ApplicationTableProps {
  applications: Application[];
  /** Latest Module 3 progress entry per application id, if any has been recorded yet. */
  currentStages: Record<string, ProgressEntry | undefined>;
}

export function ApplicationTable({ applications, currentStages }: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        No applications yet.{" "}
        <Link href="/applications/new" className="text-blue-600 underline">
          Add your first application
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <Th>Company</Th>
            <Th>Role</Th>
            <Th>Recruiter</Th>
            <Th>Current Status</Th>
            <Th>Interview Stage</Th>
            <Th>Applied Date</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {applications.map((app) => (
            <tr key={app.id}>
              <Td className="font-medium text-gray-900">{app.company_name}</Td>
              <Td>{app.job_role}</Td>
              <Td>{app.recruiter_name || "—"}</Td>
              <Td>
                <StatusBadge status={app.current_status} />
              </Td>
              <Td>{currentStages[app.id]?.stage ?? "—"}</Td>
              <Td>{formatDate(app.date_applied)}</Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/applications/${app.id}`}
                    className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
                  >
                    View
                  </Link>
                  <Link
                    href={`/applications/${app.id}/edit`}
                    className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-50"
                  >
                    Edit
                  </Link>
                  <DeleteApplicationButton id={app.id} companyName={app.company_name} />
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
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
