/**
 * Scheduled storefront go-live controller.
 * Keeps `main` blocked under Coming Soon until 12:00:00 AM IST (Jan 1, 2027),
 * then automatically unlocks the live store without requiring a manual push or PC uptime.
 */
export const SCHEDULED_GO_LIVE_AT = "2027-01-01T00:00:00+05:30";
export const SCHEDULED_GO_LIVE_MS = Date.parse(SCHEDULED_GO_LIVE_AT);

export function isScheduledMaintenanceActive(nowMs = Date.now()): boolean {
  if (process.env.MAINTENANCE_MODE === "false") return false;
  if (process.env.MAINTENANCE_MODE === "true") return true;
  return nowMs < SCHEDULED_GO_LIVE_MS;
}
