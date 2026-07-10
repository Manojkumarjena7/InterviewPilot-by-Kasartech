import Link from "next/link";
import { getApplications } from "@/lib/data/applications";
import { getCurrentStagesForApplications } from "@/lib/data/progress";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { StatusBadge } from "@/components/ui/Badge";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";

export default async function ApplicationsPage() {
  const applications = await getApplications();
  const currentStages = await getCurrentStagesForApplications(applications.map((a) => a.id));

  // Stats
  const totalApplications = applications.length;
  const activeCount = applications.filter(
    (a) =>
      a.current_status === "Recruiter Screen" ||
      a.current_status === "Interviewing" ||
      a.current_status === "Offer"
  ).length;
  const rejectedCount = applications.filter((a) => a.current_status === "Rejected").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Applications</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Track and manage all your job applications in one place
          </p>
        </div>
        <Link href="/applications/new">
          <Button className="gap-2" size="lg">
            <Plus className="h-5 w-5" />
            <span>Add Application</span>
          </Button>
        </Link>
      </div>

      {/* Stats */}
      {totalApplications > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-neutral-600">Total Applications</p>
              <p className="mt-2 text-4xl font-bold text-neutral-900">{totalApplications}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-neutral-600">Active</p>
              <p className="mt-2 text-4xl font-bold text-primary-600">{activeCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-neutral-600">Rejected</p>
              <p className="mt-2 text-4xl font-bold text-danger-600">{rejectedCount}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      {totalApplications > 0 && (
        <div className="flex gap-3">
          <div className="flex-1">
            <Input placeholder="Search applications..." />
          </div>
        </div>
      )}

      {/* Applications Table */}
      <Card>
        <CardContent className="p-6">
          <ApplicationTable applications={applications} currentStages={currentStages} />
        </CardContent>
      </Card>
    </div>
  );
}
