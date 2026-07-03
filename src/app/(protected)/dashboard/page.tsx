import Link from "next/link";
import { getApplications } from "@/lib/data/applications";
import { ApplicationStats } from "@/components/applications/ApplicationStats";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { Button } from "@/components/ui/Button";

export default async function DashboardPage() {
  const applications = await getApplications();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <Link href="/applications/new">
          <Button>Add application</Button>
        </Link>
      </div>

      <ApplicationStats applications={applications} />

      <ApplicationTable applications={applications} />
    </div>
  );
}
