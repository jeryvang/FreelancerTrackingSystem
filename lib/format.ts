/**
 * Format report date/time for display in history tables (date + time).
 */
export function formatReportDateTime(d: Date | string): string {
  return new Date(d).toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });
}
