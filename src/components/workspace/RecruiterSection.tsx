"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/FormField";
import { updateRecruiterInfo } from "@/app/(protected)/applications/[id]/recruiter-actions";
import type { RecruiterInput } from "@/lib/types/recruiter";

interface RecruiterSectionProps {
  applicationId: string;
  initialValues: RecruiterInput;
}

export function RecruiterSection({ applicationId, initialValues }: RecruiterSectionProps) {
  const router = useRouter();
  const [values, setValues] = useState<RecruiterInput>(initialValues);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateRecruiterInfo(applicationId, values);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setSuccess(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-4">
          <p className="text-sm font-medium text-danger-800">{error}</p>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-success-200 bg-success-50 p-4">
          <p className="text-sm font-medium text-success-800">Changes saved successfully!</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recruiter Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="recruiter_name">
              <Input
                id="recruiter_name"
                value={values.recruiter_name}
                onChange={(e) => setValues(v => ({ ...v, recruiter_name: e.target.value }))}
              />
            </Field>
            <Field label="Email" htmlFor="recruiter_email">
              <Input
                id="recruiter_email"
                type="email"
                value={values.recruiter_email}
                onChange={(e) => setValues(v => ({ ...v, recruiter_email: e.target.value }))}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="recruiter_phone">
              <Input
                id="recruiter_phone"
                value={values.recruiter_phone}
                onChange={(e) => setValues(v => ({ ...v, recruiter_phone: e.target.value }))}
              />
            </Field>
            <Field label="Company" htmlFor="recruiter_company">
              <Input
                id="recruiter_company"
                value={values.recruiter_company}
                onChange={(e) => setValues(v => ({ ...v, recruiter_company: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Notes" htmlFor="recruiter_notes">
            <Textarea
              id="recruiter_notes"
              value={values.recruiter_notes}
              onChange={(e) => setValues(v => ({ ...v, recruiter_notes: e.target.value }))}
              rows={4}
              placeholder="Any notes about your recruiter or interactions..."
            />
          </Field>
        </CardContent>
      </Card>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={isPending} isLoading={isPending}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}
