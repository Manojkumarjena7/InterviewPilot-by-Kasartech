"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Select, Textarea } from "@/components/ui/FormField";
import { ConfirmDeleteButton } from "@/components/workspace/ConfirmDeleteButton";
import {
  INTERVIEW_STAGES,
  EMPTY_TIMELINE_EVENT_INPUT,
  timelineEventToInput,
  type TimelineEvent,
  type TimelineEventInput,
} from "@/lib/types/timeline";
import {
  validateTimelineEventInput,
  hasTimelineErrors,
  type TimelineEventFieldErrors,
} from "@/lib/validations/timeline";
import {
  createTimelineEvent,
  updateTimelineEvent,
  deleteTimelineEvent,
} from "@/app/(protected)/applications/[id]/timeline-actions";
import { formatDate } from "@/lib/utils/format";

interface TimelineSectionProps {
  applicationId: string;
  events: TimelineEvent[];
}

export function TimelineSection({ applicationId, events }: TimelineSectionProps) {
  const [mode, setMode] = useState<"idle" | "create" | { edit: string }>("idle");

  return (
    <div className="flex flex-col gap-4">
      {mode === "idle" && (
        <div className="flex justify-end">
          <Button onClick={() => setMode("create")}>Add event</Button>
        </div>
      )}

      {mode === "create" && (
        <TimelineEventForm
          applicationId={applicationId}
          mode="create"
          initialValues={EMPTY_TIMELINE_EVENT_INPUT}
          onDone={() => setMode("idle")}
        />
      )}

      {events.length === 0 && mode === "idle" && (
        <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          No timeline events yet. Add one to start tracking this application&apos;s progress.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {events.map((event) =>
          typeof mode === "object" && mode.edit === event.id ? (
            <TimelineEventForm
              key={event.id}
              applicationId={applicationId}
              mode="edit"
              eventId={event.id}
              initialValues={timelineEventToInput(event)}
              onDone={() => setMode("idle")}
            />
          ) : (
            <Card key={event.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-800">
                      {event.stage}
                    </span>
                    <span className="text-xs text-gray-500">{formatDate(event.event_date)}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{event.title}</p>
                  {event.description && (
                    <p className="whitespace-pre-wrap text-sm text-gray-600">{event.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setMode({ edit: event.id })}
                    disabled={mode !== "idle"}
                  >
                    Edit
                  </Button>
                  <ConfirmDeleteButtonForEvent
                    applicationId={applicationId}
                    eventId={event.id}
                    eventTitle={event.title}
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

function ConfirmDeleteButtonForEvent({
  applicationId,
  eventId,
  eventTitle,
}: {
  applicationId: string;
  eventId: string;
  eventTitle: string;
}) {
  const router = useRouter();
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete the timeline event "${eventTitle}"? This cannot be undone.`}
      onDelete={async () => {
        const result = await deleteTimelineEvent(eventId, applicationId);
        if (result.success) router.refresh();
        return result;
      }}
    />
  );
}

interface TimelineEventFormProps {
  applicationId: string;
  mode: "create" | "edit";
  eventId?: string;
  initialValues: TimelineEventInput;
  onDone: () => void;
}

function TimelineEventForm({
  applicationId,
  mode,
  eventId,
  initialValues,
  onDone,
}: TimelineEventFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<TimelineEventInput>(initialValues);
  const [errors, setErrors] = useState<TimelineEventFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof TimelineEventInput>(key: K, value: TimelineEventInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateTimelineEventInput(values);
    setErrors(fieldErrors);
    if (hasTimelineErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createTimelineEvent(applicationId, values)
          : await updateTimelineEvent(eventId!, applicationId, values);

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
          <Field label="Stage" htmlFor="stage" error={errors.stage} required>
            <Select
              id="stage"
              hasError={!!errors.stage}
              value={values.stage}
              onChange={(e) => update("stage", e.target.value as TimelineEventInput["stage"])}
            >
              {INTERVIEW_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Event date" htmlFor="event_date" error={errors.event_date} required>
            <Input
              id="event_date"
              type="date"
              hasError={!!errors.event_date}
              value={values.event_date}
              onChange={(e) => update("event_date", e.target.value)}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Title" htmlFor="title" error={errors.title} required>
              <Input
                id="title"
                hasError={!!errors.title}
                value={values.title}
                onChange={(e) => update("title", e.target.value)}
                maxLength={200}
                placeholder="e.g. Recruiter called to schedule L1"
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Description" htmlFor="description" error={errors.description}>
              <Textarea
                id="description"
                hasError={!!errors.description}
                value={values.description}
                onChange={(e) => update("description", e.target.value)}
                maxLength={4000}
              />
            </Field>
          </div>
        </div>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : mode === "create" ? "Add event" : "Save changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={onDone} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
