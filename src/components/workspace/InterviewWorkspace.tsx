"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/format";
import type { Application } from "@/lib/types/application";
import type { TimelineEvent } from "@/lib/types/timeline";
import type { Note } from "@/lib/types/note";
import type { Attachment } from "@/lib/types/attachment";
import { applicationToRecruiterInput } from "@/lib/types/recruiter";
import { OverviewSection } from "@/components/workspace/OverviewSection";
import { TimelineSection } from "@/components/workspace/TimelineSection";
import { NotesSection } from "@/components/workspace/NotesSection";
import { AttachmentsSection } from "@/components/workspace/AttachmentsSection";
import { RecruiterSection } from "@/components/workspace/RecruiterSection";

const TABS = ["Overview", "Timeline", "Notes", "Attachments", "Recruiter"] as const;
type Tab = (typeof TABS)[number];

interface InterviewWorkspaceProps {
  application: Application;
  timelineEvents: TimelineEvent[];
  notes: Note[];
  attachments: Attachment[];
}

export function InterviewWorkspace({
  application,
  timelineEvents,
  notes,
  attachments,
}: InterviewWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          {application.job_role} at {application.company_name}
        </h1>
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
      </div>
    </div>
  );
}
