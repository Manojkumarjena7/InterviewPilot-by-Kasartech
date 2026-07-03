"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Field, Input, Select } from "@/components/ui/FormField";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Card } from "@/components/ui/Card";
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  PAYROLL_TYPES,
  type ApplicationInput,
} from "@/lib/types/application";
import {
  validateApplicationInput,
  hasErrors,
  type ApplicationFieldErrors,
} from "@/lib/validations/application";
import { createApplication, updateApplication } from "@/app/(protected)/applications/actions";

interface ApplicationFormProps {
  mode: "create" | "edit";
  applicationId?: string;
  initialValues: ApplicationInput;
}

export function ApplicationForm({ mode, applicationId, initialValues }: ApplicationFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ApplicationInput>(initialValues);
  const [errors, setErrors] = useState<ApplicationFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateApplicationInput(values);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createApplication(values)
          : await updateApplication(applicationId!, values);

      if (!result.success) {
        setFormError(result.message);
        if (result.fieldErrors) setErrors(result.fieldErrors);
        return;
      }

      router.push(`/applications/${result.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card className="flex flex-col gap-6">
        {formError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {formError}
          </p>
        )}

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm font-semibold text-gray-900">Role details</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Company name" htmlFor="company_name" error={errors.company_name} required>
              <Input
                id="company_name"
                hasError={!!errors.company_name}
                value={values.company_name}
                onChange={(e) => update("company_name", e.target.value)}
                maxLength={200}
              />
            </Field>

            <Field label="Job role" htmlFor="job_role" error={errors.job_role} required>
              <Input
                id="job_role"
                hasError={!!errors.job_role}
                value={values.job_role}
                onChange={(e) => update("job_role", e.target.value)}
                maxLength={200}
              />
            </Field>

            <Field label="Source" htmlFor="source" error={errors.source} required>
              <Select
                id="source"
                hasError={!!errors.source}
                value={values.source}
                onChange={(e) => update("source", e.target.value as ApplicationInput["source"])}
              >
                {APPLICATION_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Date applied" htmlFor="date_applied" error={errors.date_applied} required>
              <Input
                id="date_applied"
                type="date"
                hasError={!!errors.date_applied}
                value={values.date_applied}
                onChange={(e) => update("date_applied", e.target.value)}
              />
            </Field>

            <Field label="Current status" htmlFor="current_status" error={errors.current_status} required>
              <Select
                id="current_status"
                hasError={!!errors.current_status}
                value={values.current_status}
                onChange={(e) =>
                  update("current_status", e.target.value as ApplicationInput["current_status"])
                }
              >
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Payroll type" htmlFor="payroll_type" error={errors.payroll_type} required>
              <Select
                id="payroll_type"
                hasError={!!errors.payroll_type}
                value={values.payroll_type}
                onChange={(e) =>
                  update("payroll_type", e.target.value as ApplicationInput["payroll_type"])
                }
              >
                {PAYROLL_TYPES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Client name" htmlFor="client_name" error={errors.client_name}>
              <Input
                id="client_name"
                hasError={!!errors.client_name}
                value={values.client_name}
                onChange={(e) => update("client_name", e.target.value)}
                placeholder="For contract / third-party payroll roles"
                maxLength={200}
              />
            </Field>

            <Field label="Resume used" htmlFor="resume_used" error={errors.resume_used}>
              <Input
                id="resume_used"
                hasError={!!errors.resume_used}
                value={values.resume_used}
                onChange={(e) => update("resume_used", e.target.value)}
                placeholder="e.g. Resume_v2_DataAnalyst.pdf"
                maxLength={200}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm font-semibold text-gray-900">Recruiter</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Recruiter name" htmlFor="recruiter_name" error={errors.recruiter_name}>
              <Input
                id="recruiter_name"
                hasError={!!errors.recruiter_name}
                value={values.recruiter_name}
                onChange={(e) => update("recruiter_name", e.target.value)}
                maxLength={200}
              />
            </Field>

            <Field label="Recruiter phone" htmlFor="recruiter_phone" error={errors.recruiter_phone}>
              <Input
                id="recruiter_phone"
                type="tel"
                hasError={!!errors.recruiter_phone}
                value={values.recruiter_phone}
                onChange={(e) => update("recruiter_phone", e.target.value)}
                maxLength={20}
              />
            </Field>

            <Field label="Recruiter email" htmlFor="recruiter_email" error={errors.recruiter_email}>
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
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm font-semibold text-gray-900">Salary</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Expected salary (₹)" htmlFor="expected_salary" error={errors.expected_salary}>
              <Input
                id="expected_salary"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                hasError={!!errors.expected_salary}
                value={values.expected_salary}
                onChange={(e) => update("expected_salary", e.target.value)}
              />
            </Field>

            <Field label="Offered salary (₹)" htmlFor="offered_salary" error={errors.offered_salary}>
              <Input
                id="offered_salary"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                hasError={!!errors.offered_salary}
                value={values.offered_salary}
                onChange={(e) => update("offered_salary", e.target.value)}
              />
            </Field>
          </div>
        </fieldset>

        <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending && <Spinner className="mr-2" />}
            {isPending ? "Saving…" : mode === "create" ? "Create application" : "Save changes"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.back()} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </Card>
    </form>
  );
}
