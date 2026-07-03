import Link from "next/link";
import { notFound } from "next/navigation";
import { getApplicationById } from "@/lib/data/applications";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { DeleteApplicationButton } from "@/components/applications/DeleteApplicationButton";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils/format";

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
      <dt className="w-full text-sm font-medium text-gray-500 sm:w-48 sm:shrink-0">{label}</dt>
      <dd className="text-sm text-gray-900">{value || "—"}</dd>
    </div>
  );
}

export default async function ViewApplicationPage({ params }: { params: { id: string } }) {
  const application = await getApplicationById(params.id);

  if (!application) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
            ← Back to dashboard
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-gray-900">
            {application.job_role} at {application.company_name}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link href={`/applications/${application.id}/edit`}>
            <Button variant="secondary">Edit</Button>
          </Link>
          <DeleteApplicationButton
            id={application.id}
            companyName={application.company_name}
            redirectTo="/dashboard"
          />
        </div>
      </div>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">Role details</h2>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Company name" value={application.company_name} />
          <DetailRow label="Job role" value={application.job_role} />
          <DetailRow label="Source" value={application.source} />
          <DetailRow label="Current status" value={<StatusBadge status={application.current_status} />} />
          <DetailRow label="Date applied" value={formatDate(application.date_applied)} />
          <DetailRow label="Payroll type" value={application.payroll_type} />
          <DetailRow label="Client name" value={application.client_name} />
          <DetailRow label="Resume used" value={application.resume_used} />
        </dl>
      </Card>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">Recruiter</h2>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Recruiter name" value={application.recruiter_name} />
          <DetailRow label="Recruiter phone" value={application.recruiter_phone} />
          <DetailRow label="Recruiter email" value={application.recruiter_email} />
        </dl>
      </Card>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-gray-900">Salary</h2>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Expected salary" value={formatCurrency(application.expected_salary)} />
          <DetailRow label="Offered salary" value={formatCurrency(application.offered_salary)} />
        </dl>
      </Card>

      <Card>
        <dl className="divide-y divide-gray-100">
          <DetailRow label="Created" value={formatDateTime(application.created_at)} />
          <DetailRow label="Last updated" value={formatDateTime(application.updated_at)} />
        </dl>
      </Card>
    </div>
  );
}
