import {
  addDays,
  endOfMonth,
  format,
  getISODay,
  parse,
  startOfMonth,
  subMonths,
} from "date-fns";

/** Display format: DD-MM-YYYY (e.g. 29-01-2025) */
export const DISPLAY_DATE_FORMAT = "dd-MM-yyyy";

/** API/DB format: YYYY-MM-DD (e.g. 2025-01-29) */
export const API_DATE_FORMAT = "yyyy-MM-dd";

/**
 * Convert API date (YYYY-MM-DD) to display format (DD-MM-YYYY).
 */
export function formatDateForDisplay(isoDate: string): string {
  const date = parse(isoDate, API_DATE_FORMAT, new Date());
  return format(date, DISPLAY_DATE_FORMAT);
}

/**
 * Convert display date (DD-MM-YYYY) to API format (YYYY-MM-DD).
 */
export function parseDisplayDateToISO(display: string): string {
  const date = parse(display, DISPLAY_DATE_FORMAT, new Date());
  return format(date, API_DATE_FORMAT);
}

/**
 * Today in API format (YYYY-MM-DD) for Supabase.
 */
export function getTodayISO(): string {
  return format(new Date(), API_DATE_FORMAT);
}

/**
 * Today in display format (DD-MM-YYYY) for UI.
 */
export function getTodayDisplay(): string {
  return format(new Date(), DISPLAY_DATE_FORMAT);
}

/** Current time as HH:mm for time inputs. */
export function getCurrentTimeHHmm(): string {
  return format(new Date(), "HH:mm");
}

/** Normalize DB time (HH:mm:ss or HH:mm) to HH:mm for <input type="time">. */
export function timeToHHmm(value: string | null | undefined): string {
  if (value == null || value === "") return getCurrentTimeHHmm();
  const part = value.slice(0, 5);
  return /^\d{2}:\d{2}$/.test(part) ? part : getCurrentTimeHHmm();
}

/** One cell in the calendar grid (42 cells: 6 weeks × 7 days). */
export interface CalendarCell {
  dateISO: string;
  dayOfMonth: number;
  isCurrentMonth: boolean;
}

const CALENDAR_GRID_SIZE = 42;

/**
 * Get 42 calendar cells for a month grid (Monday-first).
 * Includes leading/trailing days from adjacent months so every cell has a date.
 */
export function getCalendarDays(month: Date): CalendarCell[] {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const daysInMonth = end.getDate();
  const padStart = getISODay(start) - 1; // 0 = Monday
  const prevMonth = subMonths(month, 1);
  const prevEnd = endOfMonth(prevMonth);
  const result: CalendarCell[] = [];

  for (let i = 0; i < padStart; i++) {
    const d = addDays(prevEnd, i - padStart + 1);
    result.push({
      dateISO: format(d, API_DATE_FORMAT),
      dayOfMonth: d.getDate(),
      isCurrentMonth: false,
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = addDays(start, day - 1);
    result.push({
      dateISO: format(d, API_DATE_FORMAT),
      dayOfMonth: day,
      isCurrentMonth: true,
    });
  }
  const remaining = CALENDAR_GRID_SIZE - result.length;
  for (let i = 0; i < remaining; i++) {
    const d = addDays(end, i + 1);
    result.push({
      dateISO: format(d, API_DATE_FORMAT),
      dayOfMonth: d.getDate(),
      isCurrentMonth: false,
    });
  }
  return result;
}

/** Month range in API format for querying check-ins. */
export function getMonthRange(month: Date): { fromDate: string; toDate: string } {
  return {
    fromDate: format(startOfMonth(month), API_DATE_FORMAT),
    toDate: format(endOfMonth(month), API_DATE_FORMAT),
  };
}
