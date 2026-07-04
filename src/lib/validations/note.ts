import type { NoteInput } from "@/lib/types/note";

export type NoteFieldErrors = Partial<Record<keyof NoteInput, string>>;

export function validateNoteInput(input: NoteInput): NoteFieldErrors {
  const errors: NoteFieldErrors = {};

  if (!input.title.trim()) {
    errors.title = "Title is required.";
  } else if (input.title.trim().length > 200) {
    errors.title = "Title is too long (max 200 characters).";
  }

  if (input.content.length > 20000) {
    errors.content = "Note is too long (max 20,000 characters).";
  }

  return errors;
}

export function hasNoteErrors(errors: NoteFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toNoteRow(input: NoteInput) {
  return {
    title: input.title.trim(),
    content: input.content.trim(),
  };
}
