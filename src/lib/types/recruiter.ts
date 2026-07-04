import type { Application } from "@/lib/types/application";

/** Shape of the editable fields on the Recruiter tab. A subset of Application. */
export interface RecruiterInput {
  recruiter_name: string;
  recruiter_phone: string;
  recruiter_email: string;
  recruiter_company: string;
  recruiter_notes: string;
}

export function applicationToRecruiterInput(app: Application): RecruiterInput {
  return {
    recruiter_name: app.recruiter_name ?? "",
    recruiter_phone: app.recruiter_phone ?? "",
    recruiter_email: app.recruiter_email ?? "",
    recruiter_company: app.recruiter_company ?? "",
    recruiter_notes: app.recruiter_notes ?? "",
  };
}
