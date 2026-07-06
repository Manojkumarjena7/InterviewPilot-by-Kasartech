import { createClient } from "@/lib/supabase/server";
import type { InterviewRound } from "@/lib/types/round";

/** Fetches all interview rounds for one application, in round order. */
export async function getInterviewRounds(applicationId: string): Promise<InterviewRound[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("interview_rounds")
    .select("*")
    .eq("application_id", applicationId)
    .order("round_number", { ascending: true });

  if (error) {
    throw new Error(`Could not load interview rounds: ${error.message}`);
  }

  return data ?? [];
}
