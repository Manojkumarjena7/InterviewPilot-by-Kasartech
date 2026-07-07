import { notFound } from "next/navigation";
import { getApplicationById } from "@/lib/data/applications";
import { getTimelineEvents } from "@/lib/data/timeline";
import { getNotes } from "@/lib/data/notes";
import { getAttachments } from "@/lib/data/attachments";
import { getProgressHistory } from "@/lib/data/progress";
import { getInterviewRounds } from "@/lib/data/rounds";
import { getHrDisclosure } from "@/lib/data/hrDisclosure";
import { getFollowUps } from "@/lib/data/followUps";
import { getApplicationResumes, getApplicationJobDescription, getApplicationDocuments, getApplicationEmailHistory } from "@/lib/data/documents";
import { InterviewWorkspace } from "@/components/workspace/InterviewWorkspace";

export default async function ApplicationWorkspacePage({
  params,
}: {
  params: { id: string };
}) {
  const application = await getApplicationById(params.id);

  if (!application) {
    notFound();
  }

  // Fetched in parallel: each is an independent RLS-scoped query, so there's
  // no benefit to sequencing them, and doing so would just add latency.
  const [
    timelineEvents,
    notes,
    attachments,
    progressHistory,
    rounds,
    hrDisclosure,
    followUps,
    resumes,
    jobDescription,
    documents,
    emailHistory,
  ] = await Promise.all([
    getTimelineEvents(application.id),
    getNotes(application.id),
    getAttachments(application.id),
    getProgressHistory(application.id),
    getInterviewRounds(application.id),
    getHrDisclosure(application.id),
    getFollowUps(application.id),
    getApplicationResumes(application.id),
    getApplicationJobDescription(application.id),
    getApplicationDocuments(application.id),
    getApplicationEmailHistory(application.id),
  ]);

  return (
    <InterviewWorkspace
      application={application}
      timelineEvents={timelineEvents}
      notes={notes}
      attachments={attachments}
      progressHistory={progressHistory}
      rounds={rounds}
      hrDisclosure={hrDisclosure}
      followUps={followUps}
      resumes={resumes}
      documents={documents}
      jobDescription={jobDescription}
      emailHistory={emailHistory}
    />
  );
}
