import Link from "next/link";
import type { Application } from "@/lib/types/application";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils/format";

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
      <dt className="w-full text-sm font-medium text-gray-500 sm:w-48 sm:shrink-0">{label}</dt>
      <dd className="text-sm text-gray-900">{value || "—"}</dd>
    </div>
  );
}

export function OverviewSection({ application }: { application: Application }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        <Link href={`/applications/${application.id}/edit`}>
          <Button variant="secondary">Edit Application</Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="secondary">Back</Button>
        </Link>
      </div>

      <Card>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Company" value={application.company_name} />
          <DetailRow label="Role" value={application.job_role} />
          <DetailRow label="Status" value={<StatusBadge status={application.current_status} />} />
          <DetailRow label="Recruiter" value={application.recruiter_name} />
          <DetailRow
            label="Salary"
            value={
              application.offered_salary !== null
                ? `${formatCurrency(application.offered_salary)} offered (expected ${formatCurrency(
                    application.expected_salary
                  )})`
                : formatCurrency(application.expected_salary)
            }
          />
          <DetailRow label="Resume used" value={application.resume_used} />
          <DetailRow label="Payroll" value={application.payroll_type} />
          <DetailRow label="Client" value={application.client_name} />
          <DetailRow label="Applied date" value={formatDate(application.date_applied)} />
        </dl>
      </Card>
    </div>
  );
}
