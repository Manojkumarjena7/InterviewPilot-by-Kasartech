/** A row exactly as it is stored in / returned from Supabase. One per application. */
export interface HrDisclosure {
  id: string;
  application_id: string;
  user_id: string;
  current_company_told: string | null;
  current_ctc_told: string | null;
  expected_ctc_told: string | null;
  notice_period_told: string | null;
  last_working_day_told: string | null;
  reason_for_switch_told: string | null;
  current_location_told: string | null;
  preferred_location_told: string | null;
  work_mode_told: string | null;
  availability_told: string | null;
  other_info: string | null;
  created_at: string;
  updated_at: string;
}

/** Shape of the editable fields, used by the form and server action. */
export interface HrDisclosureInput {
  current_company_told: string;
  current_ctc_told: string;
  expected_ctc_told: string;
  notice_period_told: string;
  last_working_day_told: string;
  reason_for_switch_told: string;
  current_location_told: string;
  preferred_location_told: string;
  work_mode_told: string;
  availability_told: string;
  other_info: string;
}

export const EMPTY_HR_DISCLOSURE_INPUT: HrDisclosureInput = {
  current_company_told: "",
  current_ctc_told: "",
  expected_ctc_told: "",
  notice_period_told: "",
  last_working_day_told: "",
  reason_for_switch_told: "",
  current_location_told: "",
  preferred_location_told: "",
  work_mode_told: "",
  availability_told: "",
  other_info: "",
};

export function hrDisclosureToInput(row: HrDisclosure | null): HrDisclosureInput {
  if (!row) return EMPTY_HR_DISCLOSURE_INPUT;
  return {
    current_company_told: row.current_company_told ?? "",
    current_ctc_told: row.current_ctc_told ?? "",
    expected_ctc_told: row.expected_ctc_told ?? "",
    notice_period_told: row.notice_period_told ?? "",
    last_working_day_told: row.last_working_day_told ?? "",
    reason_for_switch_told: row.reason_for_switch_told ?? "",
    current_location_told: row.current_location_told ?? "",
    preferred_location_told: row.preferred_location_told ?? "",
    work_mode_told: row.work_mode_told ?? "",
    availability_told: row.availability_told ?? "",
    other_info: row.other_info ?? "",
  };
}
