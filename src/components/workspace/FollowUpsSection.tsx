"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Select, Textarea } from "@/components/ui/FormField";
import { ConfirmDeleteButton } from "@/components/workspace/ConfirmDeleteButton";
import {
  FOLLOW_UP_TYPES,
  emptyFollowUpInput,
  followUpToInput,
  isOverdue,
  type FollowUp,
  type FollowUpInput,
} from "@/lib/types/followUp";
import { validateFollowUpInput, hasFollowUpErrors, type FollowUpFieldErrors } from "@/lib/validations/followUp";
import {
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
} from "@/app/(protected)/applications/[id]/followups-actions";
import { formatDateTime, localDatetimeToIso } from "@/lib/utils/format";

interface FollowUpsSectionProps {
  applicationId: string;
  followUps: FollowUp[];
}

export function FollowUpsSection({ applicationId, followUps }: FollowUpsSectionProps) {
  const [mode, setMode] = useState<"idle" | "create" | { edit: string }>("idle");

  return (
    <div className="flex flex-col gap-4">
      {mode === "idle" && (
        <div className="flex justify-end">
          <Button onClick={() => setMode("create")}>Add follow-up</Button>
        </div>
      )}

      {mode === "create" && (
        <FollowUpForm
          applicationId={applicationId}
          mode="create"
          initialValues={emptyFollowUpInput()}
          onDone={() => setMode("idle")}
        />
      )}

      {followUps.length === 0 && mode === "idle" && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No follow-ups yet. Add one for anything that needs a check-back — a recruiter reply,
          feedback, a document, or a joining formality.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {followUps.map((followUp) =>
          typeof mode === "object" && mode.edit === followUp.id ? (
            <FollowUpForm
              key={followUp.id}
              applicationId={applicationId}
              mode="edit"
              followUpId={followUp.id}
              initialValues={followUpToInput(followUp)}
              onDone={() => setMode("idle")}
            />
          ) : (
            <FollowUpCard
              key={followUp.id}
              applicationId={applicationId}
              followUp={followUp}
              disabled={mode !== "idle"}
              onEdit={() => setMode({ edit: followUp.id })}
            />
          )
        )}
      </div>
    </div>
  );
}

function StatusLabel({ followUp }: { followUp: FollowUp }) {
  if (followUp.status === "Pending" && isOverdue(followUp)) {
    return <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Overdue</span>;
  }
  const classes: Record<FollowUp["status"], string> = {
    Pending: "bg-gray-100 text-gray-700",
    Completed: "bg-green-100 text-green-800",
    Cancelled: "bg-gray-100 text-gray-500",
  };
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${classes[followUp.status]}`}>
      {followUp.status}
    </span>
  );
}

function FollowUpCard({
  applicationId,
  followUp,
  disabled,
  onEdit,
}: {
  applicationId: string;
  followUp: FollowUp;
  disabled: boolean;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function saveQuickChange(overrides: Partial<FollowUpInput>) {
    setError(null);
    const merged: FollowUpInput = { ...followUpToInput(followUp), ...overrides };
    // Converted here (browser) rather than in the Server Action so "local
    // time" correctly means the user's own timezone. Safe on fields that
    // weren't touched too — converting an already-correct ISO string back
    // to ISO is a no-op.
    const payload: FollowUpInput = {
      ...merged,
      due_at: localDatetimeToIso(merged.due_at) ?? "",
      completed_at: localDatetimeToIso(merged.completed_at) ?? "",
    };
    startTransition(async () => {
      const result = await updateFollowUp(followUp.id, applicationId, payload);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">{followUp.title}</span>
            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
              {followUp.follow_up_type}
            </span>
            <StatusLabel followUp={followUp} />
          </div>
          <p className="text-xs text-gray-500">Due {formatDateTime(followUp.due_at)}</p>
          {followUp.completed_at && (
            <p className="text-xs text-gray-500">Completed {formatDateTime(followUp.completed_at)}</p>
          )}
          {followUp.description && (
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">{followUp.description}</p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {followUp.status === "Pending" && (
            <>
              <Button
                variant="secondary"
                disabled={disabled || isPending}
                onClick={() =>
                  saveQuickChange({ status: "Completed", completed_at: new Date().toISOString() })
                }
              >
                Mark completed
              </Button>
              <Button
                variant="secondary"
                disabled={disabled || isPending}
                onClick={() => saveQuickChange({ status: "Cancelled" })}
              >
                Mark cancelled
              </Button>
            </>
          )}
          {followUp.status !== "Pending" && (
            <Button
              variant="secondary"
              disabled={disabled || isPending}
              onClick={() => saveQuickChange({ status: "Pending", completed_at: "" })}
            >
              Reopen
            </Button>
          )}
          <Button variant="secondary" disabled={disabled} onClick={onEdit}>
            Edit
          </Button>
          <ConfirmDeleteButton
            confirmMessage={`Delete "${followUp.title}"? This cannot be undone.`}
            onDelete={async () => {
              const result = await deleteFollowUp(followUp.id, applicationId);
              if (result.success) router.refresh();
              return result;
            }}
          />
        </div>
      </div>

      {isPending && (
        <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <Spinner /> Saving…
        </p>
      )}
      {error && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </Card>
  );
}

interface FollowUpFormProps {
  applicationId: string;
  mode: "create" | "edit";
  followUpId?: string;
  initialValues: FollowUpInput;
  onDone: () => void;
}

function FollowUpForm({ applicationId, mode, followUpId, initialValues, onDone }: FollowUpFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FollowUpInput>(initialValues);
  const [errors, setErrors] = useState<FollowUpFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof FollowUpInput>(key: K, value: FollowUpInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateFollowUpInput(values);
    setErrors(fieldErrors);
    if (hasFollowUpErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    // Converted here, in the browser, so "local time" correctly means the
    // user's own timezone rather than the server's.
    const payload: FollowUpInput = {
      ...values,
      due_at: localDatetimeToIso(values.due_at) ?? "",
      completed_at: localDatetimeToIso(values.completed_at) ?? "",
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createFollowUp(applicationId, payload)
          : await updateFollowUp(followUpId!, applicationId, payload);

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Type" htmlFor="follow_up_type" error={errors.follow_up_type} required>
            <Select
              id="follow_up_type"
              hasError={!!errors.follow_up_type}
              value={values.follow_up_type}
              onChange={(e) => update("follow_up_type", e.target.value as FollowUpInput["follow_up_type"])}
            >
              {FOLLOW_UP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Due date & time" htmlFor="due_at" error={errors.due_at} required>
            <Input
              id="due_at"
              type="datetime-local"
              hasError={!!errors.due_at}
              value={values.due_at}
              onChange={(e) => update("due_at", e.target.value)}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Title" htmlFor="followup_title" error={errors.title} required>
              <Input
                id="followup_title"
                hasError={!!errors.title}
                value={values.title}
                onChange={(e) => update("title", e.target.value)}
                maxLength={200}
                placeholder="e.g. Follow up on L2 feedback"
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Description" htmlFor="followup_description" error={errors.description}>
              <Textarea
                id="followup_description"
                hasError={!!errors.description}
                value={values.description}
                onChange={(e) => update("description", e.target.value)}
                rows={3}
                maxLength={4000}
              />
            </Field>
          </div>
        </div>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : mode === "create" ? "Add follow-up" : "Save changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={onDone} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
