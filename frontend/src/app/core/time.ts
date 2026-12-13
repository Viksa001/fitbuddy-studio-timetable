// Days and times, as plain functions (no Angular), so they are easy to test.
// The API sends days as 'MONDAY'... and times as 'HH:mm:ss'; inside the app a time is a number
// of minutes since midnight, which makes "ends at", overlaps and positions simple arithmetic.

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

/** Monday first, like the timetable. */
export const DAYS: readonly DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export function isDayOfWeek(value: unknown): value is DayOfWeek {
  return DAYS.includes(value as DayOfWeek);
}

/** 'MONDAY' → 'Monday' */
export function dayLabel(day: DayOfWeek): string {
  return day[0] + day.slice(1).toLowerCase();
}

/** 'MONDAY' → 'Mon' */
export function dayShort(day: DayOfWeek): string {
  return dayLabel(day).slice(0, 3);
}

/** The weekday of a date. getDay() counts from Sunday = 0, the timetable from Monday. */
export function dayOf(date: Date): DayOfWeek {
  return DAYS[(date.getDay() + 6) % 7]!;
}

/** '18:30:00' or '18:30' → 1110. Returns NaN for anything else. */
export function toMinutes(time: string): number {
  const match = /^(\d{2}):(\d{2})(:\d{2})?$/.exec(time);
  if (!match) return NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : NaN;
}

/** 1110 → '18:30' */
export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24;
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** 90 → '1.5', 120 → '2' (hours, for "weekly hours") */
export function formatHours(minutes: number): string {
  const hours = minutes / 60;
  return Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
}
