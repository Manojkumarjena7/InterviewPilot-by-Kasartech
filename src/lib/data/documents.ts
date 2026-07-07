import { createClient } from "@/lib/supabase/server";
import type { ApplicationResume, ApplicationJobDescription, ApplicationDocument, ApplicationEmailHistoryEntry } from "@/lib/types/document";

export async function getApplicationResumes(applicationId: string): Promise<ApplicationResume[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_resumes")
    .select("*")
    .eq("application_id", applicationId)
    .order("uploaded_at", { ascending: false });

  if (error) throw new Error(`Could not load resumes: ${error.message}`);
  return data ?? [];
}

export async function getApplicationJobDescription(applicationId: string): Promise<ApplicationJobDescription | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_job_descriptions")
    .select("*")
    .eq("application_id", applicationId)
    .maybeSingle();

  if (error) throw new Error(`Could not load job description: ${error.message}`);
  return data;
}

export async function getApplicationDocuments(applicationId: string): Promise<ApplicationDocument[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_documents")
    .select("*")
    .eq("application_id", applicationId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load documents: ${error.message}`);
  return data ?? [];
}

export async function getApplicationEmailHistory(applicationId: string): Promise<ApplicationEmailHistoryEntry[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("application_email_history")
    .select("*")
    .eq("application_id", applicationId)
    .order("email_date", { ascending: false });

  if (error) throw new Error(`Could not load email history: ${error.message}`);
  return data ?? [];
}
