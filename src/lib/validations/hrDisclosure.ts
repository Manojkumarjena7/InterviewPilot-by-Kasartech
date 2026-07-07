import type { HrDisclosureInput } from "@/lib/types/hrDisclosure";

export type HrDisclosureFieldErrors = Partial<Record<keyof HrDisclosureInput, string>>;

const MAX_SHORT = 200;
const MAX_LONG = 4000;

const SHORT_FIELDS: Array<keyof HrDisclosureInput> = [
  "current_ctc_told",
  "expected_ctc_told",
  "notice_period_told",
  "last_working_day_told",
  "current_location_told",
  "preferred_location_told",
  "work_mode_told",
  "availability_told",
];

export function validateHrDisclosureInput(input: HrDisclosureInput): HrDisclosureFieldErrors {
  const errors: HrDisclosureFieldErrors = {};

  for (const field of SHORT_FIELDS) {
    if (input[field].length > MAX_SHORT) {
      errors[field] = `Too long (max ${MAX_SHORT} characters).`;
    }
  }

  if (input.current_company_told.length > MAX_SHORT) {
    errors.current_company_told = `Too long (max ${MAX_SHORT} characters).`;
  }
  if (input.reason_for_switch_told.length > MAX_LONG) {
    errors.reason_for_switch_told = `Too long (max ${MAX_LONG} characters).`;
  }
  if (input.other_info.length > MAX_LONG) {
    errors.other_info = `Too long (max ${MAX_LONG} characters).`;
  }

  return errors;
}

export function hasHrDisclosureErrors(errors: HrDisclosureFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toHrDisclosureRow(input: HrDisclosureInput) {
  return {
    current_company_told: input.current_company_told.trim() || null,
    current_ctc_told: input.current_ctc_told.trim() || null,
    expected_ctc_told: input.expected_ctc_told.trim() || null,
    notice_period_told: input.notice_period_told.trim() || null,
    last_working_day_told: input.last_working_day_told.trim() || null,
    reason_for_switch_told: input.reason_for_switch_told.trim() || null,
    current_location_told: input.current_location_told.trim() || null,
    preferred_location_told: input.preferred_location_told.trim() || null,
    work_mode_told: input.work_mode_told.trim() || null,
    availability_told: input.availability_told.trim() || null,
    other_info: input.other_info.trim() || null,
  };
}
