"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/FormField";
import { saveHrDisclosure } from "@/app/(protected)/applications/[id]/hr-disclosure-actions";
import type { HrDisclosureInput } from "@/lib/types/hrDisclosure";
import { EMPTY_HR_DISCLOSURE_INPUT } from "@/lib/types/hrDisclosure";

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
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await saveHrDisclosure(applicationId, values);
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
          <p className="text-sm font-medium text-success-800">What you told HR has been recorded!</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>What I Told HR</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label="Current Company" htmlFor="current_company_told">
            <Input
              id="current_company_told"
              value={values.current_company_told}
              onChange={(e) => setValues(v => ({ ...v, current_company_told: e.target.value }))}
              placeholder="Your current employer"
            />
          </Field>

          <Field label="Current CTC" htmlFor="current_ctc_told">
            <Input
              id="current_ctc_told"
              value={values.current_ctc_told}
              onChange={(e) => setValues(v => ({ ...v, current_ctc_told: e.target.value }))}
              placeholder="Amount in rupees"
            />
          </Field>

          <Field label="Expected CTC" htmlFor="expected_ctc_told">
            <Input
              id="expected_ctc_told"
              value={values.expected_ctc_told}
              onChange={(e) => setValues(v => ({ ...v, expected_ctc_told: e.target.value }))}
              placeholder="Amount in rupees"
            />
          </Field>

          <Field label="Notice Period" htmlFor="notice_period_told">
            <Input
              id="notice_period_told"
              value={values.notice_period_told}
              onChange={(e) => setValues(v => ({ ...v, notice_period_told: e.target.value }))}
              placeholder="e.g., 30 days"
            />
          </Field>

          <Field label="Last Working Day" htmlFor="last_working_day_told">
            <Input
              id="last_working_day_told"
              value={values.last_working_day_told}
              onChange={(e) => setValues(v => ({ ...v, last_working_day_told: e.target.value }))}
              placeholder="Date"
            />
          </Field>

          <Field label="Reason for Switch" htmlFor="reason_for_switch_told">
            <Textarea
              id="reason_for_switch_told"
              value={values.reason_for_switch_told}
              onChange={(e) => setValues(v => ({ ...v, reason_for_switch_told: e.target.value }))}
              rows={3}
              placeholder="Why are you changing jobs..."
            />
          </Field>

          <Field label="Current Location" htmlFor="current_location_told">
            <Input
              id="current_location_told"
              value={values.current_location_told}
              onChange={(e) => setValues(v => ({ ...v, current_location_told: e.target.value }))}
              placeholder="Your current location"
            />
          </Field>

          <Field label="Preferred Location" htmlFor="preferred_location_told">
            <Input
              id="preferred_location_told"
              value={values.preferred_location_told}
              onChange={(e) => setValues(v => ({ ...v, preferred_location_told: e.target.value }))}
              placeholder="Where you prefer to work"
            />
          </Field>

          <Field label="Work Mode" htmlFor="work_mode_told">
            <Input
              id="work_mode_told"
              value={values.work_mode_told}
              onChange={(e) => setValues(v => ({ ...v, work_mode_told: e.target.value }))}
              placeholder="Remote, hybrid, onsite"
            />
          </Field>

          <Field label="Availability" htmlFor="availability_told">
            <Input
              id="availability_told"
              value={values.availability_told}
              onChange={(e) => setValues(v => ({ ...v, availability_told: e.target.value }))}
              placeholder="When you can join"
            />
          </Field>

          <Field label="Other Information" htmlFor="other_info">
            <Textarea
              id="other_info"
              value={values.other_info}
              onChange={(e) => setValues(v => ({ ...v, other_info: e.target.value }))}
              rows={3}
              placeholder="Any other details you shared..."
            />
          </Field>
        </CardContent>
      </Card>

      {lastUpdated && (
        <p className="text-xs text-neutral-500">Last updated {new Date(lastUpdated).toLocaleString()}</p>
      )}

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={isPending} isLoading={isPending}>
          Save Information
        </Button>
      </div>
    </form>
  );
}
