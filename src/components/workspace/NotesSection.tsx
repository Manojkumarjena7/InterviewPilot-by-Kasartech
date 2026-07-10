"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/FormField";
import type { Note } from "@/lib/types/note";
import { createNote, updateNote, deleteNote } from "@/app/(protected)/applications/[id]/notes-actions";
import { formatDateTime } from "@/lib/utils/format";
import { FileText, Trash2, Edit2, Plus } from "lucide-react";

interface NotesSectionProps {
  applicationId: string;
  notes: Note[];
}

export function NotesSection({ applicationId, notes }: NotesSectionProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleAddNote() {
    if (!noteText.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await createNote(applicationId, {
        title: "Note",
        content: noteText,
      });
      if (!result.success) {
        setError(result.message);
        return;
      }
      setNoteText("");
      setShowForm(false);
      router.refresh();
    });
  }

  function handleDeleteNote(noteId: string) {
    setError(null);
    startTransition(async () => {
      const result = await deleteNote(noteId, applicationId);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  if (notes.length === 0 && !showForm) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
          <FileText className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-600">No notes yet</p>
          <p className="text-xs text-neutral-500">Add notes to remember important details about this application</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2" fullWidth>
          <Plus className="h-4 w-4" />
          Add Note
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-3">
          <p className="text-sm font-medium text-danger-800">{error}</p>
        </div>
      )}

      {showForm && (
        <Card>
          <div className="border-b border-neutral-200 px-6 py-4">
            <h3 className="text-base font-semibold text-neutral-900">New Note</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <Field label="Note" htmlFor="note_text">
                <Textarea
                  id="note_text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write your note here..."
                  rows={4}
                />
              </Field>
              <div className="flex gap-2">
                <Button
                  onClick={handleAddNote}
                  disabled={isPending || !noteText.trim()}
                  isLoading={isPending}
                >
                  Save Note
                </Button>
                <Button
                  onClick={() => {
                    setShowForm(false);
                    setNoteText("");
                  }}
                  variant="outline"
                  disabled={isPending}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {notes.map((note) => (
          <Card key={note.id}>
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="whitespace-pre-wrap text-sm text-neutral-700">{note.content}</p>
                  <p className="mt-3 text-xs text-neutral-500">{formatDateTime(note.created_at)}</p>
                </div>
                <Button
                  onClick={() => handleDeleteNote(note.id)}
                  disabled={isPending}
                  variant="ghost"
                  size="sm"
                >
                  <Trash2 className="h-4 w-4 text-danger-600" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {!showForm && (
        <Button onClick={() => setShowForm(true)} variant="outline" fullWidth className="gap-2">
          <Plus className="h-4 w-4" />
          Add Note
        </Button>
      )}
    </div>
  );
}
