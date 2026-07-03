"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  validateApplicationInput,
  hasErrors,
  toApplicationRow,
  type ApplicationFieldErrors,
} from "@/lib/validations/application";
import type { ApplicationInput } from "@/lib/types/application";

export type ActionResult =
  | { success: true; id: string }
  | { success: false; message: string; fieldErrors?: ApplicationFieldErrors };

function revalidateApplicationPaths(id?: string) {
  revalidatePath("/dashboard");
  if (id) revalidatePath(`/applications/${id}`);
}

export async function createApplication(input: ApplicationInput): Promise<ActionResult> {
  const fieldErrors = validateApplicationInput(input);
  if (hasErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Your session has expired. Please log in again." };
  }

  const row = toApplicationRow(input);

  const { data, error } = await supabase
    .from("applications")
    .insert({ ...row, user_id: user.id })
    .select("id")
    .single();

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Could not save the application. Please try again.",
    };
  }

  revalidateApplicationPaths(data.id);
  return { success: true, id: data.id };
}

export async function updateApplication(
  id: string,
  input: ApplicationInput
): Promise<ActionResult> {
  const fieldErrors = validateApplicationInput(input);
  if (hasErrors(fieldErrors)) {
    return { success: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Your session has expired. Please log in again." };
  }

  const row = toApplicationRow(input);

  // RLS also enforces ownership, but filtering on user_id here gives an
  // explicit, immediate "not found / not yours" style error instead of a
  // silent no-op update.
  const { data, error } = await supabase
    .from("applications")
    .update(row)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .single();

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Could not update the application. Please try again.",
    };
  }

  revalidateApplicationPaths(id);
  return { success: true, id: data.id };
}

export async function deleteApplication(
  id: string
): Promise<{ success: true } | { success: false; message: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Your session has expired. Please log in again." };
  }

  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidateApplicationPaths();
  return { success: true };
}
