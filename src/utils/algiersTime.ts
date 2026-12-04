/**
 * Utility functions for Africa/Algiers timezone (UTC+01:00, no DST)
 * Ensures consistent time calculation independently of host server or client machine timezone.
 */

export const ALGIERS_TIMEZONE = 'Africa/Algiers';
export const ALGIERS_OFFSET_HOURS = 1; // UTC+1

/**
 * Strict hh:mm AM/PM regex:
 * e.g. "10:00 AM", "09:30 AM", "02:15 PM", "11:45 PM"
 * Hours: 01-12, Minutes: 00-59, Period: AM or PM
 */
export const STRICT_TIME_REGEX = /^(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/;

export function isValidStrictTime(timeStr?: string): boolean {
  if (!timeStr) return false;
  return STRICT_TIME_REGEX.test(timeStr.trim());
}

/**
 * Parses time string into 24h hours and minutes.
 * If empty or not specified, defaults to 00:00 (start of event day).
 */
export function parseStartTime(timeStr?: string): { hours: number; minutes: number } {
  if (!timeStr || !timeStr.trim()) return { hours: 0, minutes: 0 };
  const trimmed = timeStr.trim().toUpperCase();
  const isPM = trimmed.includes('PM');
  const isAM = trimmed.includes('AM');
  const clean = trimmed.replace(/[APM\s]/g, '');
  const parts = clean.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10) || 0;

  if (isNaN(hours)) hours = 0;
  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return { hours, minutes };
}

/**
 * Returns the exact UTC timestamp (in ms) when an event starts in Africa/Algiers.
 * Format: YYYY-MM-DDTHH:MM:00+01:00
 */
export function getEventStartTimestamp(dateStr: string, timeStr?: string): number {
  if (!dateStr) return 0;
  const { hours, minutes } = parseStartTime(timeStr);
  const pad = (n: number) => String(n).padStart(2, '0');
  const isoWithAlgiersOffset = `${dateStr}T${pad(hours)}:${pad(minutes)}:00+01:00`;
  const timestamp = Date.parse(isoWithAlgiersOffset);
  return isNaN(timestamp) ? 0 : timestamp;
}

/**
 * Returns the exact UTC timestamp (in ms) when an event ends in Africa/Algiers.
 * Takes into account duration in days (ends at 23:59:59+01:00 of the final day).
 */
export function getEventEndTimestamp(dateStr: string, durationDays: number = 1, timeStr?: string): number {
  const startMs = getEventStartTimestamp(dateStr, timeStr);
  if (!startMs) return 0;

  // Duration in days: (durationDays - 1) full days + until end of that day (23:59:59)
  const days = Math.max(1, durationDays || 1);
  const [y, m, d] = dateStr.split('-').map(Number);
  const endDate = new Date(Date.UTC(y, m - 1, d + (days - 1)));
  const pad = (n: number) => String(n).padStart(2, '0');
  const endIso = `${endDate.getUTCFullYear()}-${pad(endDate.getUTCMonth() + 1)}-${pad(endDate.getUTCDate())}T23:59:59+01:00`;
  const endMs = Date.parse(endIso);

  return isNaN(endMs) ? startMs + days * 24 * 3600 * 1000 : endMs;
}

export type EventStatus = 'upcoming' | 'started' | 'completed' | 'unspecified';

export function isIsoDate(dateStr?: string): boolean {
  if (!dateStr) return false;
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim());
}

export function isDateUnspecified(dateStr?: string): boolean {
  if (!dateStr) return false;
  return dateStr.trim().toLowerCase() === 'unspecified';
}

export function isDateTbd(dateStr?: string): boolean {
  if (!dateStr) return false;
  const lower = dateStr.trim().toLowerCase();
  return lower === 'tbd' || lower === 'to be determined';
}

export function formatEventDateDisplay(dateStr?: string): string {
  if (!dateStr || isDateUnspecified(dateStr)) return '';
  if (isDateTbd(dateStr)) return 'TO BE DETERMINED';
  return dateStr;
}

/**
 * Computes event status based on Africa/Algiers timezone (UTC+1) and admin manual overrides.
 *
 * Rules:
 * 1. If manualStatus is 'unspecified', keep 'unspecified' (locked against dynamic triggers).
 * 2. If date is non-ISO ('unspecified' or 'TO BE DETERMINED'), preserve manualStatus.
 * 3. For ISO dates:
 *    - Passed (ISO date + duration) -> trigger 'completed'
 *    - Reached start time/day with duration > 0 -> trigger 'started'
 *    - Otherwise preserve manualStatus (allows admin manual overrides before triggers fire)
 */
export function calculateEventStatus(
  dateStr: string,
  timeStr?: string,
  durationDays: number = 0,
  manualStatus?: string
): EventStatus {
  if (manualStatus === 'unspecified') {
    return 'unspecified';
  }

  const fallbackStatus: EventStatus =
    manualStatus === 'upcoming' || manualStatus === 'started' || manualStatus === 'completed'
      ? manualStatus
      : 'upcoming';

  if (!isIsoDate(dateStr)) {
    return fallbackStatus;
  }

  const now = Date.now();
  const startMs = getEventStartTimestamp(dateStr, timeStr);
  const endMs = getEventEndTimestamp(dateStr, durationDays, timeStr);

  if (!startMs) {
    return fallbackStatus;
  }

  // Finished once ISO date + duration has passed
  if (now > endMs) {
    return 'completed';
  }

  // Trigger 'started' when duration > 0 and start time/day has arrived (unless manually completed)
  if (now >= startMs && Number(durationDays) > 0 && fallbackStatus !== 'completed') {
    return 'started';
  }

  return fallbackStatus;
}

/**
 * Returns formatted current date & time string in Africa/Algiers.
 */
export function getCurrentAlgiersDateTimeString(): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: ALGIERS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
}
