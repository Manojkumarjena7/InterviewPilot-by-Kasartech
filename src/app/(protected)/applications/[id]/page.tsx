import { notFound } from "next/navigation";
import { getApplicationById } from "@/lib/data/applications";
import { getTimelineEvents } from "@/lib/data/timeline";
import { getNotes } from "@/lib/data/notes";
import { getAttachments } from "@/lib/data/attachments";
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
  const [timelineEvents, notes, attachments] = await Promise.all([
    getTimelineEvents(application.id),
    getNotes(application.id),
    getAttachments(application.id),
  ]);

  return (
    <InterviewWorkspace
      application={application}
      timelineEvents={timelineEvents}
      notes={notes}
      attachments={attachments}
    />
  );
}
