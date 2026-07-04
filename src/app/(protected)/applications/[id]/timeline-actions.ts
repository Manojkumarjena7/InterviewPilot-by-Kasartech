"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { verifyApplicationOwnership } from "@/lib/workspace/ownership";
import {
  validateTimelineEventInput,
  hasTimelineErrors,
  toTimelineEventRow,
  type TimelineEventFieldErrors,
} from "@/lib/validations/timeline";
import type { TimelineEventInput } from "@/lib/types/timeline";

export type TimelineActionResult =
  | { success: true }
  | { success: false; message: string; fieldErrors?: TimelineEventFieldErrors };

export async function createTimelineEvent(
  applicationId: string,
  input: TimelineEventInput
): Promise<TimelineActionResult> {
  const fieldErrors = validateTimelineEventInput(input);
  if (hasTimelineErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const owns = await verifyApplicationOwnership(supabase, applicationId, user.id);
  if (!owns) {
    return { success: false, message: "Application not found." };
  }

  const { error } = await supabase.from("timeline_events").insert({
    ...toTimelineEventRow(input),
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("createTimelineEvent failed:", error.message);
    return { success: false, message: "Could not save the event. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function updateTimelineEvent(
  eventId: string,
  applicationId: string,
  input: TimelineEventInput
): Promise<TimelineActionResult> {
  const fieldErrors = validateTimelineEventInput(input);
  if (hasTimelineErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("timeline_events")
    .update(toTimelineEventRow(input))
    .eq("id", eventId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("updateTimelineEvent failed:", error.message);
    return { success: false, message: "Could not update the event. Please try again." };
  }
  if (!data || data.length === 0) {
    return { success: false, message: "Event not found." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}

export async function deleteTimelineEvent(
  eventId: string,
  applicationId: string
): Promise<TimelineActionResult> {
  const auth = await requireUser();
  if (!auth.ok) return { success: false, message: auth.message };
  const { supabase, user } = auth;

  const { error } = await supabase
    .from("timeline_events")
    .delete()
    .eq("id", eventId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("deleteTimelineEvent failed:", error.message);
    return { success: false, message: "Could not delete the event. Please try again." };
  }

  revalidatePath(`/applications/${applicationId}`);
  return { success: true };
}
