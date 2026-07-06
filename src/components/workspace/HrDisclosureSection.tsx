"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Textarea } from "@/components/ui/FormField";
import type { HrDisclosureInput } from "@/lib/types/hrDisclosure";
import {
  validateHrDisclosureInput,
  hasHrDisclosureErrors,
  type HrDisclosureFieldErrors,
} from "@/lib/validations/hrDisclosure";
import { saveHrDisclosure } from "@/app/(protected)/applications/[id]/hr-disclosure-actions";
import { formatDateTime } from "@/lib/utils/format";

interface HrDisclosureSectionProps {
  applicationId: string;
  initialValues: HrDisclosureInput;
  lastUpdated: string | null;
}

export function HrDisclosureSection({
  applicationId,
  initialValues,
  lastUpdated,
}: HrDisclosureSectionProps) {
  const router = useRouter();
  const [values, setValues] = useState<HrDisclosureInput>(initialValues);
  const [errors, setErrors] = useState<HrDisclosureFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof HrDisclosureInput>(key: K, value: HrDisclosureInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSavedMessage(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSavedMessage(null);

    const fieldErrors = validateHrDisclosureInput(values);
    setErrors(fieldErrors);
    if (hasHrDisclosureErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    startTransition(async () => {
      const result = await saveHrDisclosure(applicationId, values);
      if (!result.success) {
        setFormError(result.message);
        if (result.fieldErrors) setErrors(result.fieldErrors);
        return;
      }
      setSavedMessage("Saved.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card className="flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          What you&apos;ve told this recruiter/HR — check this before your next call so you don&apos;t
          contradict yourself.
          {lastUpdated && <> Last updated {formatDateTime(lastUpdated)}.</>}
        </p>

        {formError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {formError}
          </p>
        )}
        {savedMessage && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700" role="status">
            {savedMessage}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Current company told"
            htmlFor="current_company_told"
            error={errors.current_company_told}
          >
            <Input
              id="current_company_told"
              hasError={!!errors.current_company_told}
              value={values.current_company_told}
              onChange={(e) => update("current_company_told", e.target.value)}
              maxLength={200}
            />
          </Field>

          <Field label="Current CTC told" htmlFor="current_ctc_told" error={errors.current_ctc_told}>
            <Input
              id="current_ctc_told"
              hasError={!!errors.current_ctc_told}
              value={values.current_ctc_told}
              onChange={(e) => update("current_ctc_told", e.target.value)}
              maxLength={200}
              placeholder="e.g. 18 LPA fixed"
            />
          </Field>

          <Field label="Expected CTC told" htmlFor="expected_ctc_told" error={errors.expected_ctc_told}>
            <Input
              id="expected_ctc_told"
              hasError={!!errors.expected_ctc_told}
              value={values.expected_ctc_told}
              onChange={(e) => update("expected_ctc_told", e.target.value)}
              maxLength={200}
              placeholder="e.g. 24-26 LPA"
            />
          </Field>

          <Field label="Notice period told" htmlFor="notice_period_told" error={errors.notice_period_told}>
            <Input
              id="notice_period_told"
              hasError={!!errors.notice_period_told}
              value={values.notice_period_told}
              onChange={(e) => update("notice_period_told", e.target.value)}
              maxLength={200}
              placeholder="e.g. 60 days, negotiable to 30"
            />
          </Field>

          <Field
            label="Last working day told"
            htmlFor="last_working_day_told"
            error={errors.last_working_day_told}
          >
            <Input
              id="last_working_day_told"
              hasError={!!errors.last_working_day_told}
              value={values.last_working_day_told}
              onChange={(e) => update("last_working_day_told", e.target.value)}
              maxLength={200}
            />
          </Field>

          <Field
            label="Current location told"
            htmlFor="current_location_told"
            error={errors.current_location_told}
          >
            <Input
              id="current_location_told"
              hasError={!!errors.current_location_told}
              value={values.current_location_told}
              onChange={(e) => update("current_location_told", e.target.value)}
              maxLength={200}
            />
          </Field>

          <Field
            label="Preferred location told"
            htmlFor="preferred_location_told"
            error={errors.preferred_location_told}
          >
            <Input
              id="preferred_location_told"
              hasError={!!errors.preferred_location_told}
              value={values.preferred_location_told}
              onChange={(e) => update("preferred_location_told", e.target.value)}
              maxLength={200}
            />
          </Field>

          <Field label="Work mode told" htmlFor="work_mode_told" error={errors.work_mode_told}>
            <Input
              id="work_mode_told"
              hasError={!!errors.work_mode_told}
              value={values.work_mode_told}
              onChange={(e) => update("work_mode_told", e.target.value)}
              maxLength={200}
              placeholder="e.g. Hybrid, 3 days in office"
            />
          </Field>

          <Field label="Availability told" htmlFor="availability_told" error={errors.availability_told}>
            <Input
              id="availability_told"
              hasError={!!errors.availability_told}
              value={values.availability_told}
              onChange={(e) => update("availability_told", e.target.value)}
              maxLength={200}
            />
          </Field>
        </div>

        <Field
          label="Reason for switch told"
          htmlFor="reason_for_switch_told"
          error={errors.reason_for_switch_told}
        >
          <Textarea
            id="reason_for_switch_told"
            hasError={!!errors.reason_for_switch_told}
            value={values.reason_for_switch_told}
            onChange={(e) => update("reason_for_switch_told", e.target.value)}
            rows={2}
          />
        </Field>

        <Field label="Other important information" htmlFor="other_info" error={errors.other_info}>
          <Textarea
            id="other_info"
            hasError={!!errors.other_info}
            value={values.other_info}
            onChange={(e) => update("other_info", e.target.value)}
            rows={3}
          />
        </Field>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
