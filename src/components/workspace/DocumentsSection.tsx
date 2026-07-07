"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { ApplicationResume, ApplicationDocument, ApplicationJobDescription, ApplicationEmailHistoryEntry } from "@/lib/types/document";
import { formatDateTime } from "@/lib/utils/format";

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
  const [expandedSection, setExpandedSection] = useState<"resumes" | "documents" | "jd" | "email" | null>(null);

  return (
    <div className="flex flex-col gap-6">
      {/* Resumes Section */}
      <Card>
        <div
          className="cursor-pointer"
          onClick={() => setExpandedSection(expandedSection === "resumes" ? null : "resumes")}
        >
          <h3 className="text-base font-semibold text-gray-900">
            Resumes {resumes.length > 0 && <span className="text-sm font-normal text-gray-500">({resumes.length})</span>}
          </h3>
        </div>
        {expandedSection === "resumes" && (
          <div className="mt-3 flex flex-col gap-2">
            {resumes.length === 0 ? (
              <p className="text-sm text-gray-500">No resumes uploaded yet.</p>
            ) : (
              resumes.map((resume) => (
                <div key={resume.id} className="flex items-center justify-between rounded border border-gray-200 bg-gray-50 p-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{resume.title}</p>
                    <p className="text-xs text-gray-500">v{resume.version} — {formatDateTime(resume.uploaded_at)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Job Description Section */}
      <Card>
        <div
          className="cursor-pointer"
          onClick={() => setExpandedSection(expandedSection === "jd" ? null : "jd")}
        >
          <h3 className="text-base font-semibold text-gray-900">Job Description</h3>
        </div>
        {expandedSection === "jd" && (
          <div className="mt-3">
            {jobDescription ? (
              <div className="flex flex-col gap-2">
                {jobDescription.title && (
                  <p className="text-sm font-medium text-gray-900">{jobDescription.title}</p>
                )}
                <p className="text-xs text-gray-500">Status: {jobDescription.review_status}</p>
                {jobDescription.notes && (
                  <p className="whitespace-pre-wrap text-sm text-gray-700">{jobDescription.notes}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No job description uploaded yet.</p>
            )}
          </div>
        )}
      </Card>

      {/* Documents Section */}
      <Card>
        <div
          className="cursor-pointer"
          onClick={() => setExpandedSection(expandedSection === "documents" ? null : "documents")}
        >
          <h3 className="text-base font-semibold text-gray-900">
            Documents {documents.length > 0 && <span className="text-sm font-normal text-gray-500">({documents.length})</span>}
          </h3>
        </div>
        {expandedSection === "documents" && (
          <div className="mt-3 flex flex-col gap-2">
            {documents.length === 0 ? (
              <p className="text-sm text-gray-500">No documents recorded yet.</p>
            ) : (
              documents.map((doc) => (
                <div key={doc.id} className="rounded border border-gray-200 bg-gray-50 p-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                      <p className="text-xs text-gray-500">
                        {doc.document_type} — {doc.status}
                      </p>
                      {doc.description && (
                        <p className="mt-1 text-xs text-gray-700">{doc.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Email History Section */}
      <Card>
        <div
          className="cursor-pointer"
          onClick={() => setExpandedSection(expandedSection === "email" ? null : "email")}
        >
          <h3 className="text-base font-semibold text-gray-900">
            Email History {emailHistory.length > 0 && <span className="text-sm font-normal text-gray-500">({emailHistory.length})</span>}
          </h3>
        </div>
        {expandedSection === "email" && (
          <div className="mt-3 flex flex-col gap-2">
            {emailHistory.length === 0 ? (
              <p className="text-sm text-gray-500">No email records yet.</p>
            ) : (
              emailHistory.map((email) => (
                <div key={email.id} className="rounded border border-gray-200 bg-gray-50 p-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{email.subject}</p>
                    <p className="text-xs text-gray-500">
                      {email.from_address} → {email.to_address}
                    </p>
                    <p className="text-xs text-gray-500">{formatDateTime(email.email_date)}</p>
                    {email.summary && (
                      <p className="mt-1 text-xs text-gray-700">{email.summary}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
