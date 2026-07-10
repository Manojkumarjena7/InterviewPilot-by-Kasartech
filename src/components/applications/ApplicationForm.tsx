"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/FormField";
import {
  validateApplicationInput,
  type ApplicationFieldErrors,
} from "@/lib/validations/application";
import type { ApplicationInput } from "@/lib/types/application";
import { EMPTY_APPLICATION_INPUT } from "@/lib/types/application";
import { createApplication, updateApplication } from "@/app/(protected)/applications/actions";

interface ApplicationFormProps {
  mode: "create" | "edit";
  applicationId?: string;
  initialValues: ApplicationInput;
}

export function ApplicationForm({
  mode,
  applicationId,
  initialValues,
}: ApplicationFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ApplicationInput>(initialValues);
  const [errors, setErrors] = useState<ApplicationFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update<K extends keyof ApplicationInput>(key: K, value: ApplicationInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validateApplicationInput(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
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

      router.push("/applications");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-4">
          <p className="text-sm font-medium text-danger-800">{formError}</p>
        </div>
      )}

      {/* Job Information Section */}
      <div className="space-y-4 border-b border-neutral-200 pb-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          Job Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company Name" htmlFor="company_name" error={errors.company_name} required>
            <Input
              id="company_name"
              hasError={!!errors.company_name}
              value={values.company_name}
              onChange={(e) => update("company_name", e.target.value)}
              placeholder="e.g., Google, Amazon"
            />
          </Field>
          <Field label="Job Role" htmlFor="job_role" error={errors.job_role} required>
            <Input
              id="job_role"
              hasError={!!errors.job_role}
              value={values.job_role}
              onChange={(e) => update("job_role", e.target.value)}
              placeholder="e.g., Software Engineer"
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Source" htmlFor="source" error={errors.source} required>
            <Select
              id="source"
              hasError={!!errors.source}
              value={values.source}
              onChange={(e) => update("source", e.target.value as ApplicationInput["source"])}
            >
              <option value="">Select source...</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Naukri">Naukri</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </Select>
          </Field>
          <Field label="Payroll Type" htmlFor="payroll_type" error={errors.payroll_type} required>
            <Select
              id="payroll_type"
              hasError={!!errors.payroll_type}
              value={values.payroll_type}
              onChange={(e) => update("payroll_type", e.target.value as ApplicationInput["payroll_type"])}
            >
              <option value="">Select payroll type...</option>
              <option value="Full-time (Direct)">Full-time (Direct)</option>
              <option value="Contract">Contract</option>
              <option value="Full-time (Vendor)">Full-time (Vendor)</option>
            </Select>
          </Field>
        </div>
      </div>

      {/* Recruiter Information Section */}
      <div className="space-y-4 border-b border-neutral-200 pb-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          Recruiter Details
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Recruiter Name" htmlFor="recruiter_name" error={errors.recruiter_name}>
            <Input
              id="recruiter_name"
              hasError={!!errors.recruiter_name}
              value={values.recruiter_name}
              onChange={(e) => update("recruiter_name", e.target.value)}
              placeholder="Full name"
            />
          </Field>
          <Field label="Email" htmlFor="recruiter_email" error={errors.recruiter_email}>
            <Input
              id="recruiter_email"
              type="email"
              hasError={!!errors.recruiter_email}
              value={values.recruiter_email}
              onChange={(e) => update("recruiter_email", e.target.value)}
              placeholder="recruiter@company.com"
            />
          </Field>
        </div>
        <Field label="Phone" htmlFor="recruiter_phone" error={errors.recruiter_phone}>
          <Input
            id="recruiter_phone"
            hasError={!!errors.recruiter_phone}
            value={values.recruiter_phone}
            onChange={(e) => update("recruiter_phone", e.target.value)}
            placeholder="+1 (555) 000-0000"
          />
        </Field>
      </div>

      {/* Client & Resume Section */}
      <div className="space-y-4 border-b border-neutral-200 pb-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          Additional Details
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Client Name (if vendor)" htmlFor="client_name" error={errors.client_name}>
            <Input
              id="client_name"
              hasError={!!errors.client_name}
              value={values.client_name}
              onChange={(e) => update("client_name", e.target.value)}
              placeholder="Name of end client"
            />
          </Field>
          <Field label="Resume Used" htmlFor="resume_used" error={errors.resume_used}>
            <Input
              id="resume_used"
              hasError={!!errors.resume_used}
              value={values.resume_used}
              onChange={(e) => update("resume_used", e.target.value)}
              placeholder="e.g., GenAI Resume v2"
            />
          </Field>
        </div>
      </div>

      {/* Application Details Section */}
      <div className="space-y-4 border-b border-neutral-200 pb-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          Application Details
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Date Applied" htmlFor="date_applied" error={errors.date_applied} required>
            <Input
              id="date_applied"
              type="date"
              hasError={!!errors.date_applied}
              value={values.date_applied}
              onChange={(e) => update("date_applied", e.target.value)}
            />
          </Field>
          <Field label="Status" htmlFor="current_status" error={errors.current_status} required>
            <Select
              id="current_status"
              hasError={!!errors.current_status}
              value={values.current_status}
              onChange={(e) =>
                update(
                  "current_status",
                  e.target.value as ApplicationInput["current_status"]
                )
              }
            >
              <option value="">Select status...</option>
              <option value="Applied">Applied</option>
              <option value="Recruiter Screen">Recruiter Screen</option>
              <option value="Interviewing">Interviewing</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
              <option value="On Hold">On Hold</option>
              <option value="Withdrawn">Withdrawn</option>
            </Select>
          </Field>
        </div>
      </div>

      {/* Salary Information Section */}
      <div className="space-y-4 pb-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          Salary Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Expected Salary" htmlFor="expected_salary" error={errors.expected_salary} hint="In rupees">
            <Input
              id="expected_salary"
              type="number"
              hasError={!!errors.expected_salary}
              value={values.expected_salary}
              onChange={(e) => update("expected_salary", e.target.value)}
              placeholder="0"
            />
          </Field>
          <Field label="Offered Salary" htmlFor="offered_salary" error={errors.offered_salary} hint="In rupees">
            <Input
              id="offered_salary"
              type="number"
              hasError={!!errors.offered_salary}
              value={values.offered_salary}
              onChange={(e) => update("offered_salary", e.target.value)}
              placeholder="0"
            />
          </Field>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 border-t border-neutral-200 pt-6">
        <Button
          type="submit"
          disabled={isPending}
          isLoading={isPending}
        >
          {mode === "create" ? "Create Application" : "Save Changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
