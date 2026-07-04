"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Textarea } from "@/components/ui/FormField";
import { ConfirmDeleteButton } from "@/components/workspace/ConfirmDeleteButton";
import { EMPTY_NOTE_INPUT, noteToInput, type Note, type NoteInput } from "@/lib/types/note";
import { validateNoteInput, hasNoteErrors, type NoteFieldErrors } from "@/lib/validations/note";
import { createNote, updateNote, deleteNote } from "@/app/(protected)/applications/[id]/notes-actions";
import { formatDateTime } from "@/lib/utils/format";

interface NotesSectionProps {
  applicationId: string;
  notes: Note[];
}

export function NotesSection({ applicationId, notes }: NotesSectionProps) {
  const [mode, setMode] = useState<"idle" | "create" | { edit: string }>("idle");
  const [search, setSearch] = useState("");

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Input
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
          aria-label="Search notes"
        />
        {mode === "idle" && (
          <Button className="ml-auto" onClick={() => setMode("create")}>
            Add note
          </Button>
        )}
      </div>

      {mode === "create" && (
        <NoteForm
          applicationId={applicationId}
          mode="create"
          initialValues={EMPTY_NOTE_INPUT}
          onDone={() => setMode("idle")}
        />
      )}

      {notes.length === 0 && mode === "idle" && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No notes yet. Use notes for HR discussions, interview questions, answers, feedback, or
          personal reminders.
        </div>
      )}

      {notes.length > 0 && filteredNotes.length === 0 && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No notes match &ldquo;{search}&rdquo;.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {filteredNotes.map((note) =>
          typeof mode === "object" && mode.edit === note.id ? (
            <NoteForm
              key={note.id}
              applicationId={applicationId}
              mode="edit"
              noteId={note.id}
              initialValues={noteToInput(note)}
              onDone={() => setMode("idle")}
            />
          ) : (
            <Card key={note.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm font-medium text-gray-900">{note.title}</p>
                  <p className="whitespace-pre-wrap text-sm text-gray-700">{note.content}</p>
                  <p className="text-xs text-gray-400">
                    Last updated {formatDateTime(note.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setMode({ edit: note.id })}
                    disabled={mode !== "idle"}
                  >
                    Edit
                  </Button>
                  <ConfirmDeleteButtonForNote
                    applicationId={applicationId}
                    noteId={note.id}
                    noteTitle={note.title}
                  />
                </div>
              </div>
            </Card>
          )
        )}
      </div>
    </div>
  );
}

function ConfirmDeleteButtonForNote({
  applicationId,
  noteId,
  noteTitle,
}: {
  applicationId: string;
  noteId: string;
  noteTitle: string;
}) {
  const router = useRouter();
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete the note "${noteTitle}"? This cannot be undone.`}
      onDelete={async () => {
        const result = await deleteNote(noteId, applicationId);
        if (result.success) router.refresh();
        return result;
      }}
    />
  );
}

interface NoteFormProps {
  applicationId: string;
  mode: "create" | "edit";
  noteId?: string;
  initialValues: NoteInput;
  onDone: () => void;
}

function NoteForm({ applicationId, mode, noteId, initialValues, onDone }: NoteFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<NoteInput>(initialValues);
  const [errors, setErrors] = useState<NoteFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof NoteInput>(key: K, value: NoteInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateNoteInput(values);
    setErrors(fieldErrors);
    if (hasNoteErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createNote(applicationId, values)
          : await updateNote(noteId!, applicationId, values);

      if (!result.success) {
        setFormError(result.message);
        if (result.fieldErrors) setErrors(result.fieldErrors);
        return;
      }

      router.refresh();
      onDone();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card className="flex flex-col gap-4">
        {formError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {formError}
          </p>
        )}

        <Field label="Title" htmlFor="note_title" error={errors.title} required>
          <Input
            id="note_title"
            hasError={!!errors.title}
            value={values.title}
            onChange={(e) => update("title", e.target.value)}
            maxLength={200}
          />
        </Field>

        <Field label="Content" htmlFor="note_content" error={errors.content}>
          <Textarea
            id="note_content"
            hasError={!!errors.content}
            value={values.content}
            onChange={(e) => update("content", e.target.value)}
            rows={6}
            maxLength={20000}
          />
        </Field>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : mode === "create" ? "Add note" : "Save changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={onDone} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
