"use client";

import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/utils/format";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Application } from "@/lib/types/application";
import type { ProgressEntry } from "@/lib/types/progress";
import { ChevronRight, ExternalLink } from "lucide-react";

interface ApplicationTableProps {
  applications: Application[];
  currentStages: Record<string, ProgressEntry | undefined>;
}

export function ApplicationTable({
  applications,
  currentStages,
}: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
        <p className="text-sm font-medium text-neutral-600">No applications yet</p>
        <p className="text-xs text-neutral-500">Create your first application to get started</p>
        <Link href="/applications/new" className="mt-4 inline-block">
          <Button variant="primary">Create Application</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table w-full">
        <thead>
          <tr>
            <th>Company</th>
            <th>Role</th>
            <th>Status</th>
            <th className="hidden sm:table-cell">Applied</th>
            <th className="hidden md:table-cell">Expected Salary</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app.id} className="group hover:bg-primary-50">
              <td className="font-medium text-neutral-900">{app.company_name}</td>
              <td className="text-neutral-700">{app.job_role}</td>
              <td>
                <StatusBadge status={app.current_status} />
              </td>
              <td className="hidden text-sm text-neutral-600 sm:table-cell">
                {formatDate(app.date_applied)}
              </td>
              <td className="hidden text-sm text-neutral-600 md:table-cell">
                {app.expected_salary ? formatCurrency(app.expected_salary) : "—"}
              </td>
              <td>
                <Link href={`/applications/${app.id}`} className="inline-block">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="group-hover:text-primary-600"
                  >
                    <span className="hidden sm:inline">Open</span>
                    <ChevronRight className="h-4 w-4 sm:hidden" />
                  </Button>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
