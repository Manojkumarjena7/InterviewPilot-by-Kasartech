/** A row exactly as it is stored in / returned from Supabase. */
export interface Note {
  id: string;
  application_id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server actions. */
export interface NoteInput {
  title: string;
  content: string;
}

export const EMPTY_NOTE_INPUT: NoteInput = {
  title: "",
  content: "",
};

export function noteToInput(note: Note): NoteInput {
  return {
    title: note.title,
    content: note.content,
  };
}
