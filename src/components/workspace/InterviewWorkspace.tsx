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
import { hrDisclosureToInput, type HrDisclosure } from "@/lib/types/hrDisclosure";
import { applicationToRecruiterInput } from "@/lib/types/recruiter";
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
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          {application.job_role} at {application.company_name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Current stage:{" "}
          <span className="font-medium text-gray-800">{currentStage ?? "Not tracked yet"}</span>
        </p>
      </div>

      <div role="tablist" aria-label="Interview workspace sections" className="flex flex-wrap gap-1 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "-mb-px rounded-t-md border border-b-0 px-4 py-2 text-sm font-medium",
              activeTab === tab
                ? "border-gray-200 bg-white text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-800"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div role="tabpanel">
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
    </div>
  );
}
