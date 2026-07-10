"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { ApplicationResume, ApplicationDocument, ApplicationJobDescription, ApplicationEmailHistoryEntry } from "@/lib/types/document";
import { formatDateTime, formatDate } from "@/lib/utils/format";
import { FileText, FileUp, Mail, BookOpen, Trash2 } from "lucide-react";

interface DocumentsSectionProps {
  applicationId: string;
  resumes: ApplicationResume[];
  documents: ApplicationDocument[];
  jobDescription: ApplicationJobDescription | null;
  emailHistory: ApplicationEmailHistoryEntry[];
}

export function DocumentsSection({
  applicationId,
  resumes,
  documents,
  jobDescription,
  emailHistory,
}: DocumentsSectionProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>("resumes");

  const sections = [
    {
      id: "resumes",
      label: "Resumes",
      icon: FileUp,
      count: resumes.length,
      content: (
        <div className="space-y-2">
          {resumes.length === 0 ? (
            <p className="text-sm text-neutral-500">No resumes uploaded</p>
          ) : (
            resumes.map((resume) => (
              <div key={resume.id} className="rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-neutral-900">{resume.title}</p>
                    <p className="text-xs text-neutral-500 mt-1">Version {resume.version}</p>
                    <p className="text-xs text-neutral-500">Uploaded {formatDateTime(resume.uploaded_at)}</p>
                  </div>
                  <Badge size="sm" variant="neutral">v{resume.version}</Badge>
                </div>
              </div>
            ))
          )}
        </div>
      ),
    },
    {
      id: "jd",
      label: "Job Description",
      icon: BookOpen,
      count: jobDescription ? 1 : 0,
      content: jobDescription ? (
        <div className="space-y-3">
          <div className="rounded-lg border border-neutral-200 p-4">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-neutral-900">{jobDescription.title}</h4>
              <Badge size="sm" variant={jobDescription.review_status === "Reviewed" ? "success" : "warning"}>
                {jobDescription.review_status}
              </Badge>
            </div>
            {jobDescription.notes && (
              <p className="text-sm text-neutral-700">{jobDescription.notes}</p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">No job description added</p>
      ),
    },
    {
      id: "documents",
      label: "Documents",
      icon: FileText,
      count: documents.length,
      content: (
        <div className="space-y-2">
          {documents.length === 0 ? (
            <p className="text-sm text-neutral-500">No documents uploaded</p>
          ) : (
            documents.map((doc) => (
              <div key={doc.id} className="rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-neutral-900">{doc.title}</p>
                    <p className="text-xs text-neutral-500 mt-1">{doc.document_type}</p>
                    <p className="text-xs text-neutral-500">Status: {doc.status}</p>
                  </div>
                  <Badge size="sm" variant="neutral">{doc.document_type}</Badge>
                </div>
              </div>
            ))
          )}
        </div>
      ),
    },
    {
      id: "emails",
      label: "Email History",
      icon: Mail,
      count: emailHistory.length,
      content: (
        <div className="space-y-2">
          {emailHistory.length === 0 ? (
            <p className="text-sm text-neutral-500">No emails logged</p>
          ) : (
            emailHistory.map((email) => (
              <div key={email.id} className="rounded-lg border border-neutral-200 p-3 hover:bg-neutral-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">{email.subject}</p>
                    <p className="text-xs text-neutral-500 mt-1">
                      From: {email.from_address}
                    </p>
                    <p className="text-xs text-neutral-500">
                      To: {email.to_address}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatDate(email.email_date)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      {sections.map((section) => {
        const Icon = section.icon;
        const isExpanded = expandedSection === section.id;

        return (
          <Card key={section.id}>
            <button
              onClick={() => setExpandedSection(isExpanded ? null : section.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-50 transition-subtle"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-primary-600" />
                <span className="font-medium text-neutral-900">{section.label}</span>
                <Badge size="sm" variant="neutral">{section.count}</Badge>
              </div>
              <div className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}>
                <svg className="h-5 w-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </button>

            {isExpanded && (
              <>
                <div className="border-t border-neutral-200" />
                <div className="px-6 py-4">
                  {section.content}
                </div>
              </>
            )}
          </Card>
        );
      })}
    </div>
  );
}
