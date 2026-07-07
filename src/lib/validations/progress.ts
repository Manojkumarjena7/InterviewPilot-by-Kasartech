import { PROGRESS_STAGES, type ProgressStage } from "@/lib/types/progress";

export function validateProgressStage(stage: string): string | null {
  if (!PROGRESS_STAGES.includes(stage as ProgressStage)) {
    return "Select a valid stage.";
  }
  return null;
}
