import { createClient } from "@/lib/supabase/server";
import type { HrDisclosure } from "@/lib/types/hrDisclosure";

/** Fetches the single "What I Told HR" record for one application, if any exists yet. */
export async function getHrDisclosure(applicationId: string): Promise<HrDisclosure | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_hr_disclosures")
    .select("*")
    .eq("application_id", applicationId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load HR disclosure details: ${error.message}`);
  }

  return data;
}
