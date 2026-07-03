import type { ApplicationStatus } from "@/lib/types/application";
import { cn } from "@/lib/utils/format";

const STATUS_CLASSES: Record<ApplicationStatus, string> = {
  Applied: "bg-gray-100 text-gray-800",
  "Recruiter Screen": "bg-blue-100 text-blue-800",
  Interviewing: "bg-indigo-100 text-indigo-800",
  Offer: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  "On Hold": "bg-yellow-100 text-yellow-800",
  Withdrawn: "bg-gray-100 text-gray-500",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded px-2 py-1 text-xs font-medium whitespace-nowrap",
        STATUS_CLASSES[status]
      )}
    >
      {status}
    </span>
  );
}
