"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/format";
import type { Application } from "@/lib/types/application";
import type { TimelineEvent } from "@/lib/types/timeline";
import type { Note } from "@/lib/types/note";
import type { Attachment } from "@/lib/types/attachment";
import type { ProgressEntry } from "@/lib/types/progress";
import type { InterviewRound } from "@/lib/types/round";
import type { FollowUp } from "@/lib/types/followUp";
import type { ApplicationResume, ApplicationDocument, ApplicationJobDescription, ApplicationEmailHistoryEntry } from "@/lib/types/document";
import { applicationToRecruiterInput } from "@/lib/types/recruiter";
import { hrDisclosureToInput, type HrDisclosure } from "@/lib/types/hrDisclosure";
import { OverviewSection } from "@/components/workspace/OverviewSection";
import { ProgressSection } from "@/components/workspace/ProgressSection";
import { RoundsSection } from "@/components/workspace/RoundsSection";
import { TimelineSection } from "@/components/workspace/TimelineSection";
import { NotesSection } from "@/components/workspace/NotesSection";
import { AttachmentsSection } from "@/components/workspace/AttachmentsSection";
import { RecruiterSection } from "@/components/workspace/RecruiterSection";
import { HrDisclosureSection } from "@/components/workspace/HrDisclosureSection";
import { FollowUpsSection } from "@/components/workspace/FollowUpsSection";
import { DocumentsSection } from "@/components/workspace/DocumentsSection";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Briefcase, Mail, DollarSign, Calendar } from "lucide-react";

const TABS = [
  "Overview",
  "Progress",
  "Rounds",
  "Timeline",
  "Notes",
  "Attachments",
  "Recruiter",
  "What I Told HR",
  "Follow-ups",
  "Documents",
] as const;
type Tab = (typeof TABS)[number];

interface InterviewWorkspaceProps {
  application: Application;
  timelineEvents: TimelineEvent[];
  notes: Note[];
  attachments: Attachment[];
  progressHistory: ProgressEntry[];
  rounds: InterviewRound[];
  hrDisclosure: HrDisclosure | null;
  followUps: FollowUp[];
  resumes: ApplicationResume[];
  documents: ApplicationDocument[];
  jobDescription: ApplicationJobDescription | null;
  emailHistory: ApplicationEmailHistoryEntry[];
}

export function InterviewWorkspace({
  application,
  timelineEvents,
  notes,
  attachments,
  progressHistory,
  rounds,
  hrDisclosure,
  followUps,
  resumes,
  documents,
  jobDescription,
  emailHistory,
}: InterviewWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const currentStage = progressHistory[0]?.stage ?? null;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <Card className="lg:col-span-2">
          <div className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-neutral-900">{application.job_role}</h1>
                <p className="mt-1 text-lg text-neutral-600">{application.company_name}</p>
              </div>
              <StatusBadge status={application.current_status} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Applied</p>
                <p className="mt-1 text-sm font-medium text-neutral-900">
                  {new Date(application.date_applied).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Source</p>
                <p className="mt-1 text-sm font-medium text-neutral-900">{application.source}</p>
              </div>
              {application.expected_salary && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Expected</p>
                  <p className="mt-1 text-sm font-medium text-neutral-900">
                    ₹{(application.expected_salary / 100000).toFixed(1)}L
                  </p>
                </div>
              )}
              {currentStage && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Stage</p>
                  <p className="mt-1 text-sm font-medium text-neutral-900">{currentStage}</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Quick Info Cards */}
        <div className="space-y-4">
          {application.recruiter_name && (
            <Card className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Recruiter</p>
              <p className="mt-2 font-medium text-neutral-900">{application.recruiter_name}</p>
              {application.recruiter_email && (
                <a
                  href={`mailto:${application.recruiter_email}`}
                  className="text-xs text-primary-600 hover:text-primary-700"
                >
                  {application.recruiter_email}
                </a>
              )}
            </Card>
          )}
          {application.offered_salary && (
            <Card className="border-success-200 bg-success-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-success-700">Offered Salary</p>
              <p className="mt-2 text-xl font-bold text-success-900">
                ₹{(application.offered_salary / 100000).toFixed(1)}L
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Card>
        <div className="border-b border-neutral-200">
          <div className="overflow-x-auto">
            <div
              role="tablist"
              aria-label="Interview workspace sections"
              className="flex gap-1 px-6 py-4"
            >
              {TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-4 py-2 text-sm font-medium transition-subtle border-b-2 -mb-4 pb-4",
                    activeTab === tab
                      ? "border-primary-600 text-primary-600"
                      : "border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div role="tabpanel" className="p-6">
          {activeTab === "Overview" && <OverviewSection application={application} />}
          {activeTab === "Progress" && (
            <ProgressSection applicationId={application.id} history={progressHistory} />
          )}
          {activeTab === "Rounds" && <RoundsSection applicationId={application.id} rounds={rounds} />}
          {activeTab === "Timeline" && (
            <TimelineSection applicationId={application.id} events={timelineEvents} />
          )}
          {activeTab === "Notes" && <NotesSection applicationId={application.id} notes={notes} />}
          {activeTab === "Attachments" && (
            <AttachmentsSection applicationId={application.id} attachments={attachments} />
          )}
          {activeTab === "Recruiter" && (
            <RecruiterSection
              key={application.updated_at}
              applicationId={application.id}
              initialValues={applicationToRecruiterInput(application)}
            />
          )}
          {activeTab === "What I Told HR" && (
            <HrDisclosureSection
              key={hrDisclosure?.updated_at ?? "new"}
              applicationId={application.id}
              initialValues={hrDisclosureToInput(hrDisclosure)}
              lastUpdated={hrDisclosure?.updated_at ?? null}
            />
          )}
          {activeTab === "Follow-ups" && (
            <FollowUpsSection applicationId={application.id} followUps={followUps} />
          )}
          {activeTab === "Documents" && (
            <DocumentsSection
              applicationId={application.id}
              resumes={resumes}
              documents={documents}
              jobDescription={jobDescription}
              emailHistory={emailHistory}
            />
          )}
        </div>
      </Card>
    </div>
  );
}
