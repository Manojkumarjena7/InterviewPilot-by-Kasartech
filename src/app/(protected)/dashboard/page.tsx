import Link from "next/link";
import { getApplications } from "@/lib/data/applications";
import { getCurrentStagesForApplications } from "@/lib/data/progress";
import { getUpcomingInterviews } from "@/lib/data/schedule";
import { getActionRequiredFollowUps } from "@/lib/data/followUps";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { Briefcase, CheckCircle, Clock, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const applications = await getApplications();
  const currentStages = await getCurrentStagesForApplications(applications.map((a) => a.id));
  const upcomingInterviews = await getUpcomingInterviews(10);
  const actionRequiredFollowUps = await getActionRequiredFollowUps(10);

  const nextInterview = upcomingInterviews[0] ?? null;
  
  // Calculate statistics
  const totalApplications = applications.length;
  const activeApplications = applications.filter(a => 
    a.current_status === "Recruiter Screen" || 
    a.current_status === "Interviewing" || 
    a.current_status === "Offer"
  ).length;
  const rejectedApplications = applications.filter(a => a.current_status === "Rejected").length;
  const offeredApplications = applications.filter(a => a.current_status === "Offer").length;

  const stats = [
    {
      label: "Total Applications",
      value: totalApplications,
      icon: Briefcase,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Active",
      value: activeApplications,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      label: "Offers",
      value: offeredApplications,
      icon: CheckCircle,
      color: "text-success-600",
      bgColor: "bg-success-50",
    },
    {
      label: "Pending Actions",
      value: actionRequiredFollowUps.length,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
        <p className="text-sm text-neutral-600">Welcome back! Your interview pipeline overview awaits.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-neutral-900">{stat.value}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Next Interview & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Next Interview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Next Interview</CardTitle>
            <CardDescription>Upcoming scheduled interview</CardDescription>
          </CardHeader>
          <CardContent>
            {nextInterview ? (
              <div className="space-y-4">
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-neutral-900">{nextInterview.round_name}</p>
                      <p className="text-sm text-neutral-600">{nextInterview.company_name}</p>
                      <p className="mt-2 text-sm text-neutral-500">{nextInterview.job_role}</p>
                    </div>
                    <Badge variant="primary" size="sm">
                      {nextInterview.round_type}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center gap-4 border-t border-neutral-200 pt-4 text-sm">
                    <div>
                      <p className="text-neutral-600">Date</p>
                      <p className="font-medium text-neutral-900">
                        {new Date(nextInterview.scheduled_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-neutral-600">Time</p>
                      <p className="font-medium text-neutral-900">
                        {new Date(nextInterview.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                </div>
                <Link href={`/applications/${nextInterview.application_id}`}>
                  <Button fullWidth variant="primary">
                    Open Application
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-8 text-center">
                <Clock className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
                <p className="text-sm font-medium text-neutral-600">No interviews scheduled</p>
                <p className="text-xs text-neutral-500">Schedule an interview to get started</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/applications/new" className="block">
              <Button fullWidth variant="primary" size="md">
                + New Application
              </Button>
            </Link>
            <Link href="/applications" className="block">
              <Button fullWidth variant="outline" size="md">
                View All Applications
              </Button>
            </Link>
            <Link href="/dashboard" className="block">
              <Button fullWidth variant="outline" size="md">
                View Follow-ups
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Interviews */}
      {upcomingInterviews.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Interviews</CardTitle>
            <CardDescription>Next {Math.min(5, upcomingInterviews.length)} interviews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingInterviews.slice(0, 5).map((interview) => (
                <Link
                  key={interview.round_id}
                  href={`/applications/${interview.application_id}`}
                  className="block rounded-lg border border-neutral-200 p-3 transition-subtle hover:bg-neutral-50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-neutral-900">{interview.company_name}</p>
                      <p className="text-sm text-neutral-600">{interview.round_name}</p>
                    </div>
                    <div className="text-right text-sm text-neutral-600">
                      {new Date(interview.scheduled_at).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Required */}
      {actionRequiredFollowUps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Action Required</CardTitle>
            <CardDescription>Follow-ups that need attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {actionRequiredFollowUps.slice(0, 5).map((followUp) => (
                <Link
                  key={followUp.id}
                  href={`/applications/${followUp.application_id}`}
                  className="block rounded-lg border border-neutral-200 p-3 transition-subtle hover:bg-neutral-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 truncate">{followUp.title}</p>
                      <p className="text-sm text-neutral-600">{followUp.company_name}</p>
                    </div>
                    <Badge variant="danger" size="sm">
                      {followUp.follow_up_type}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Applications</CardTitle>
          <CardDescription>Your complete job application history</CardDescription>
        </CardHeader>
        <CardContent>
          <ApplicationTable applications={applications} currentStages={currentStages} />
        </CardContent>
      </Card>
    </div>
  );
}
