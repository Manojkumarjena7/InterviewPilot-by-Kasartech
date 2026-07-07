import Link from "next/link";
import { getApplications } from "@/lib/data/applications";
import { getCurrentStagesForApplications } from "@/lib/data/progress";
import { getUpcomingInterviews } from "@/lib/data/schedule";
import { getActionRequiredFollowUps } from "@/lib/data/followUps";
import { ApplicationStats } from "@/components/applications/ApplicationStats";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { NextInterviewCard } from "@/components/dashboard/NextInterviewCard";
import { UpcomingInterviews } from "@/components/dashboard/UpcomingInterviews";
import { ActionRequiredFollowUps } from "@/components/dashboard/ActionRequiredFollowUps";
import { Button } from "@/components/ui/Button";

export default async function DashboardPage() {
  const applications = await getApplications();
  const currentStages = await getCurrentStagesForApplications(applications.map((a) => a.id));
  const upcomingInterviews = await getUpcomingInterviews(10);
  const actionRequiredFollowUps = await getActionRequiredFollowUps(10);

  const nextInterview = upcomingInterviews[0] ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <Link href="/applications/new">
          <Button>Add application</Button>
        </Link>
      </div>

      <ApplicationStats applications={applications} />

      <NextInterviewCard interview={nextInterview} />

      <UpcomingInterviews interviews={upcomingInterviews} />

      <ActionRequiredFollowUps followUps={actionRequiredFollowUps} />

      <ApplicationTable applications={applications} currentStages={currentStages} />
    </div>
  );
}
