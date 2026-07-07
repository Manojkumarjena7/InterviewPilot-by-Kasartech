/** Joins class names, skipping falsy values. Avoids pulling in a dependency. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return "—";
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Just the date portion of a full timestamp (not a date-only value like date_applied — use formatDate for that). */
export function formatTimestampDate(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return "—";
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Just the time portion of a full timestamp, e.g. "02:30 PM". */
export function formatTime(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return "—";
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Converts a `datetime-local` input's raw value (naive wall-clock time,
 * no timezone attached) to a proper UTC ISO string.
 *
 * CRITICAL: only call this from client-side code. A date-time string with
 * no timezone offset (e.g. "2026-07-10T14:30") is parsed by JavaScript as
 * local time *to whichever runtime parses it* — in the browser that
 * correctly means the user's own timezone, but if this same string were
 * parsed inside a Server Action instead, "local" would silently mean the
 * server's timezone (typically UTC), shifting the stored moment by
 * whatever the offset between the two happens to be. Always convert in
 * the browser, before the value is sent to a Server Action.
 */
export function localDatetimeToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}
