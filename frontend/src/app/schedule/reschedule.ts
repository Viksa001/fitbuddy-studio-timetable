// Moving a class to another day or time, as plain functions (the professor asked for the clash
// check and the rollback to be plain TypeScript with unit tests). No Angular, no HTTP: the
// calendar and the Rescheduler service call these and only draw or send the result.
import { ScheduledClass } from '../core/models';
import { DayOfWeek, dayLabel, formatTime } from '../core/time';
import { overlaps } from './calendar-layout';

/** Classes move in steps of 15 minutes. */
export const STEP = 15;

/** Where a class should go: which class, which day, which start time (minutes since midnight). */
export interface Move {
  readonly id: number;
  readonly day: DayOfWeek;
  readonly start: number;
}

/** Rounds to the nearest step: 9:07 → 9:00, 9:08 → 9:15. */
export function snap(minutes: number, step = STEP): number {
  return Math.round(minutes / step) * step;
}

/**
 * The new start time after a class was dragged `dy` pixels down (negative: up).
 * The calendar draws `hourPx` pixels per hour, so dy pixels are dy × 60 / hourPx minutes.
 */
export function startAfterDrag(start: number, dy: number, hourPx: number): number {
  return snap(start + (dy * 60) / hourPx);
}

/** The class's current place, as a Move. Used to remember where to go back to. */
export function placeOf(cls: ScheduledClass): Move {
  return { id: cls.id, day: cls.day, start: cls.start };
}

/** True if the move would leave the class where it already is. */
export function isSamePlace(cls: ScheduledClass, move: Move): boolean {
  return cls.day === move.day && cls.start === move.start;
}

/**
 * The timetable with one class at its new place. A new array: the other classes are the same
 * objects, so moving (or moving back) one class never touches the others. The same function
 * does the rollback: "move back" is applyMove with the place remembered before the move.
 */
export function applyMove(classes: readonly ScheduledClass[], move: Move): ScheduledClass[] {
  return classes.map((c) => (c.id === move.id ? { ...c, day: move.day, start: move.start } : c));
}

/**
 * Why the move is not allowed, or null if it is. A class may not:
 * - run past midnight or start before it;
 * - overlap another class in the same room;
 * - overlap another class of the same instructor (they cannot teach two classes at once).
 * Back-to-back classes (one ends at 10:00, the next starts at 10:00) are fine.
 */
export function findClash(classes: readonly ScheduledClass[], move: Move): string | null {
  const cls = classes.find((c) => c.id === move.id);
  if (!cls) return 'This class is no longer on the timetable.';

  const moved = { id: cls.id, start: move.start, duration: cls.duration };
  if (moved.start < 0 || moved.start + moved.duration > 24 * 60) return 'A class must start and end on the same day.';

  for (const other of classes) {
    if (other.id === cls.id || other.day !== move.day || !overlaps(moved, other)) continue;
    const when = `${dayLabel(other.day)} ${formatTime(other.start)}–${formatTime(other.start + other.duration)}`;
    if (other.room.id === cls.room.id) return `${cls.room.name} is already booked then: ${other.name}, ${when}.`;
    if (other.instructor.id === cls.instructor.id) return `${cls.instructor.name} already teaches ${other.name} then, ${when}.`;
  }
  return null;
}
