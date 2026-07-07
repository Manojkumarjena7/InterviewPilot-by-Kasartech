"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Select, Textarea } from "@/components/ui/FormField";
import { ConfirmDeleteButton } from "@/components/workspace/ConfirmDeleteButton";
import {
  ROUND_TYPES,
  ROUND_STATUSES,
  ROUND_RESULTS,
  emptyInterviewRoundInput,
  interviewRoundToInput,
  type InterviewRound,
  type InterviewRoundInput,
} from "@/lib/types/round";
import { validateInterviewRoundInput, hasRoundErrors, type RoundFieldErrors } from "@/lib/validations/round";
import {
  createInterviewRound,
  updateInterviewRound,
  deleteInterviewRound,
} from "@/app/(protected)/applications/[id]/rounds-actions";
import { formatDateTime, localDatetimeToIso } from "@/lib/utils/format";

interface RoundsSectionProps {
  applicationId: string;
  rounds: InterviewRound[];
}

const DISCUSSION_FIELDS: Array<{ key: keyof InterviewRound; label: string }> = [
  { key: "discussion_summary", label: "Discussion summary" },
  { key: "questions_asked", label: "Questions asked" },
  { key: "answers_given", label: "Answers given" },
  { key: "technical_topics", label: "Technical topics" },
  { key: "feedback_received", label: "Feedback received" },
  { key: "performance_notes", label: "Personal performance notes" },
  { key: "follow_up_action", label: "Follow-up action" },
];

export function RoundsSection({ applicationId, rounds }: RoundsSectionProps) {
  const [mode, setMode] = useState<"idle" | "create" | { edit: string }>("idle");
  const nextRoundNumber = rounds.reduce((max, r) => Math.max(max, r.round_number), 0) + 1;

  return (
    <div className="flex flex-col gap-4">
      {mode === "idle" && (
        <div className="flex justify-end">
          <Button onClick={() => setMode("create")}>Add round</Button>
        </div>
      )}

      {mode === "create" && (
        <RoundForm
          applicationId={applicationId}
          mode="create"
          initialValues={emptyInterviewRoundInput(nextRoundNumber)}
          onDone={() => setMode("idle")}
        />
      )}

      {rounds.length === 0 && mode === "idle" && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No interview rounds yet. Add one for each round this application goes through — however
          many that turns out to be.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {rounds.map((round) =>
          typeof mode === "object" && mode.edit === round.id ? (
            <RoundForm
              key={round.id}
              applicationId={applicationId}
              mode="edit"
              roundId={round.id}
              initialValues={interviewRoundToInput(round)}
              onDone={() => setMode("idle")}
            />
          ) : (
            <RoundCard
              key={round.id}
              applicationId={applicationId}
              round={round}
              disabled={mode !== "idle"}
              onEdit={() => setMode({ edit: round.id })}
            />
          )
        )}
      </div>
    </div>
  );
}

function RoundCard({
  applicationId,
  round,
  disabled,
  onEdit,
}: {
  applicationId: string;
  round: InterviewRound;
  disabled: boolean;
  onEdit: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function saveQuickChange(overrides: Partial<InterviewRoundInput>) {
    setError(null);
    const merged: InterviewRoundInput = { ...interviewRoundToInput(round), ...overrides };
    // Converting here (in the browser) rather than inside the Server
    // Action is what makes "local time" correctly mean the user's own
    // timezone. Safe to apply even to fields that weren't touched by
    // `overrides`: converting an already-correct ISO string is a no-op.
    const payload: InterviewRoundInput = {
      ...merged,
      scheduled_at: localDatetimeToIso(merged.scheduled_at) ?? "",
      completed_at: localDatetimeToIso(merged.completed_at) ?? "",
    };
    startTransition(async () => {
      const result = await updateInterviewRound(round.id, applicationId, payload);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  const presentDiscussionFields = DISCUSSION_FIELDS.filter((f) => round[f.key]);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">
              Round {round.round_number}: {round.round_name}
            </span>
            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{round.round_type}</span>
            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{round.status}</span>
          </div>
          {round.interviewer_name && (
            <p className="text-xs text-gray-500">Interviewer: {round.interviewer_name}</p>
          )}
          {round.scheduled_at && (
            <p className="text-xs text-gray-500">Scheduled: {formatDateTime(round.scheduled_at)}</p>
          )}
          {round.completed_at && (
            <p className="text-xs text-gray-500">Completed: {formatDateTime(round.completed_at)}</p>
          )}
          {round.description && (
            <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">{round.description}</p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {round.status === "Not Scheduled" && (
            <Button
              variant="secondary"
              disabled={disabled || isPending}
              onClick={() => saveQuickChange({ status: "Scheduled" })}
            >
              Mark scheduled
            </Button>
          )}
          {round.status === "Scheduled" && (
            <Button
              variant="secondary"
              disabled={disabled || isPending}
              onClick={() =>
                saveQuickChange({
                  status: "Completed",
                  completed_at: new Date().toISOString(),
                })
              }
            >
              Mark completed
            </Button>
          )}
          {(round.status === "Not Scheduled" || round.status === "Scheduled") && (
            <Button
              variant="secondary"
              disabled={disabled || isPending}
              onClick={() => saveQuickChange({ status: "Cancelled" })}
            >
              Cancel
            </Button>
          )}
          <Select
            aria-label="Result"
            value={round.result}
            disabled={disabled || isPending}
            onChange={(e) => saveQuickChange({ result: e.target.value as InterviewRoundInput["result"] })}
            className="w-auto"
          >
            {ROUND_RESULTS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
          <Button variant="secondary" disabled={disabled} onClick={onEdit}>
            Edit
          </Button>
          <ConfirmDeleteButton
            confirmMessage={`Delete "${round.round_name}" (Round ${round.round_number})? This cannot be undone.`}
            onDelete={async () => {
              const result = await deleteInterviewRound(round.id, applicationId);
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

      {presentDiscussionFields.length > 0 && (
        <div className="mt-3 flex flex-col gap-2 border-t border-gray-100 pt-3">
          {presentDiscussionFields.map((f) => (
            <div key={f.key}>
              <p className="text-xs font-medium text-gray-500">{f.label}</p>
              <p className="whitespace-pre-wrap text-sm text-gray-700">{String(round[f.key])}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

interface RoundFormProps {
  applicationId: string;
  mode: "create" | "edit";
  roundId?: string;
  initialValues: InterviewRoundInput;
  onDone: () => void;
}

function RoundForm({ applicationId, mode, roundId, initialValues, onDone }: RoundFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<InterviewRoundInput>(initialValues);
  const [errors, setErrors] = useState<RoundFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof InterviewRoundInput>(key: K, value: InterviewRoundInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateInterviewRoundInput(values);
    setErrors(fieldErrors);
    if (hasRoundErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    // Converted here, in the browser, so "local time" correctly means the
    // user's own timezone rather than the server's (see localDatetimeToIso).
    const payload: InterviewRoundInput = {
      ...values,
      scheduled_at: localDatetimeToIso(values.scheduled_at) ?? "",
      completed_at: localDatetimeToIso(values.completed_at) ?? "",
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createInterviewRound(applicationId, payload)
          : await updateInterviewRound(roundId!, applicationId, payload);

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

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm font-semibold text-gray-900">Round details</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Round number" htmlFor="round_number" error={errors.round_number} required>
              <Input
                id="round_number"
                type="number"
                min={1}
                step={1}
                hasError={!!errors.round_number}
                value={values.round_number}
                onChange={(e) => update("round_number", e.target.value)}
              />
            </Field>

            <Field label="Round name" htmlFor="round_name" error={errors.round_name} required>
              <Input
                id="round_name"
                hasError={!!errors.round_name}
                value={values.round_name}
                onChange={(e) => update("round_name", e.target.value)}
                maxLength={200}
                placeholder="e.g. Technical Screen, Case Study, Bar Raiser"
              />
            </Field>

            <Field label="Round type" htmlFor="round_type" error={errors.round_type} required>
              <Select
                id="round_type"
                hasError={!!errors.round_type}
                value={values.round_type}
                onChange={(e) => update("round_type", e.target.value as InterviewRoundInput["round_type"])}
              >
                {ROUND_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Status" htmlFor="status" error={errors.status} required>
              <Select
                id="status"
                hasError={!!errors.status}
                value={values.status}
                onChange={(e) => update("status", e.target.value as InterviewRoundInput["status"])}
              >
                {ROUND_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Result" htmlFor="result" error={errors.result} required>
              <Select
                id="result"
                hasError={!!errors.result}
                value={values.result}
                onChange={(e) => update("result", e.target.value as InterviewRoundInput["result"])}
              >
                {ROUND_RESULTS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Interviewer name" htmlFor="interviewer_name" error={errors.interviewer_name}>
              <Input
                id="interviewer_name"
                hasError={!!errors.interviewer_name}
                value={values.interviewer_name}
                onChange={(e) => update("interviewer_name", e.target.value)}
                maxLength={200}
              />
            </Field>

            <Field label="Scheduled at" htmlFor="scheduled_at" error={errors.scheduled_at}>
              <Input
                id="scheduled_at"
                type="datetime-local"
                hasError={!!errors.scheduled_at}
                value={values.scheduled_at}
                onChange={(e) => update("scheduled_at", e.target.value)}
              />
            </Field>

            <Field label="Completed at" htmlFor="completed_at" error={errors.completed_at}>
              <Input
                id="completed_at"
                type="datetime-local"
                hasError={!!errors.completed_at}
                value={values.completed_at}
                onChange={(e) => update("completed_at", e.target.value)}
              />
            </Field>
          </div>

          <Field label="Description" htmlFor="description" error={errors.description}>
            <Textarea
              id="description"
              hasError={!!errors.description}
              value={values.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              maxLength={4000}
            />
          </Field>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm font-semibold text-gray-900">Discussion history</legend>

          <Field label="Discussion summary" htmlFor="discussion_summary" error={errors.discussion_summary}>
            <Textarea
              id="discussion_summary"
              hasError={!!errors.discussion_summary}
              value={values.discussion_summary}
              onChange={(e) => update("discussion_summary", e.target.value)}
              rows={3}
            />
          </Field>

          <Field label="Questions asked" htmlFor="questions_asked" error={errors.questions_asked}>
            <Textarea
              id="questions_asked"
              hasError={!!errors.questions_asked}
              value={values.questions_asked}
              onChange={(e) => update("questions_asked", e.target.value)}
              rows={3}
            />
          </Field>

          <Field label="Answers given" htmlFor="answers_given" error={errors.answers_given}>
            <Textarea
              id="answers_given"
              hasError={!!errors.answers_given}
              value={values.answers_given}
              onChange={(e) => update("answers_given", e.target.value)}
              rows={3}
            />
          </Field>

          <Field label="Technical topics" htmlFor="technical_topics" error={errors.technical_topics}>
            <Textarea
              id="technical_topics"
              hasError={!!errors.technical_topics}
              value={values.technical_topics}
              onChange={(e) => update("technical_topics", e.target.value)}
              rows={2}
            />
          </Field>

          <Field label="Feedback received" htmlFor="feedback_received" error={errors.feedback_received}>
            <Textarea
              id="feedback_received"
              hasError={!!errors.feedback_received}
              value={values.feedback_received}
              onChange={(e) => update("feedback_received", e.target.value)}
              rows={2}
            />
          </Field>

          <Field
            label="Personal performance notes"
            htmlFor="performance_notes"
            error={errors.performance_notes}
          >
            <Textarea
              id="performance_notes"
              hasError={!!errors.performance_notes}
              value={values.performance_notes}
              onChange={(e) => update("performance_notes", e.target.value)}
              rows={2}
            />
          </Field>

          <Field label="Follow-up action" htmlFor="follow_up_action" error={errors.follow_up_action}>
            <Textarea
              id="follow_up_action"
              hasError={!!errors.follow_up_action}
              value={values.follow_up_action}
              onChange={(e) => update("follow_up_action", e.target.value)}
              rows={2}
            />
          </Field>
        </fieldset>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : mode === "create" ? "Add round" : "Save changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={onDone} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
