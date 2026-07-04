"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Field, Input, Textarea } from "@/components/ui/FormField";
import type { RecruiterInput } from "@/lib/types/recruiter";
import {
  validateRecruiterInput,
  hasRecruiterErrors,
  type RecruiterFieldErrors,
} from "@/lib/validations/recruiter";
import { updateRecruiterInfo } from "@/app/(protected)/applications/[id]/recruiter-actions";

interface RecruiterSectionProps {
  applicationId: string;
  initialValues: RecruiterInput;
}

export function RecruiterSection({ applicationId, initialValues }: RecruiterSectionProps) {
  const router = useRouter();
  const [values, setValues] = useState<RecruiterInput>(initialValues);
  const [errors, setErrors] = useState<RecruiterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof RecruiterInput>(key: K, value: RecruiterInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSavedMessage(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSavedMessage(null);

    const fieldErrors = validateRecruiterInput(values);
    setErrors(fieldErrors);
    if (hasRecruiterErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    startTransition(async () => {
      const result = await updateRecruiterInfo(applicationId, values);
      if (!result.success) {
        setFormError(result.message);
        if (result.fieldErrors) setErrors(result.fieldErrors);
        return;
      }
      setSavedMessage("Recruiter details saved.");
      router.refresh();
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
        {savedMessage && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700" role="status">
            {savedMessage}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="recruiter_name" error={errors.recruiter_name}>
            <Input
              id="recruiter_name"
              hasError={!!errors.recruiter_name}
              value={values.recruiter_name}
              onChange={(e) => update("recruiter_name", e.target.value)}
              maxLength={200}
            />
          </Field>

          <Field label="Company" htmlFor="recruiter_company" error={errors.recruiter_company}>
            <Input
              id="recruiter_company"
              hasError={!!errors.recruiter_company}
              value={values.recruiter_company}
              onChange={(e) => update("recruiter_company", e.target.value)}
              maxLength={200}
              placeholder="Staffing agency or firm the recruiter works for"
            />
          </Field>

          <Field label="Phone" htmlFor="recruiter_phone" error={errors.recruiter_phone}>
            <Input
              id="recruiter_phone"
              type="tel"
              hasError={!!errors.recruiter_phone}
              value={values.recruiter_phone}
              onChange={(e) => update("recruiter_phone", e.target.value)}
              maxLength={20}
            />
          </Field>

          <Field label="Email" htmlFor="recruiter_email" error={errors.recruiter_email}>
            <Input
              id="recruiter_email"
              type="email"
              hasError={!!errors.recruiter_email}
              value={values.recruiter_email}
              onChange={(e) => update("recruiter_email", e.target.value)}
              maxLength={200}
            />
          </Field>
        </div>

        <Field label="Notes" htmlFor="recruiter_notes" error={errors.recruiter_notes}>
          <Textarea
            id="recruiter_notes"
            hasError={!!errors.recruiter_notes}
            value={values.recruiter_notes}
            onChange={(e) => update("recruiter_notes", e.target.value)}
            rows={4}
            maxLength={4000}
            placeholder="e.g. Prefers WhatsApp, based in the Bangalore office"
          />
        </Field>

        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : "Save recruiter details"}
          </Button>
        </div>
      </Card>
    </form>
  );
}
