// Totals for the overview page. Plain functions over the timetable:
// no Angular, no HTTP, so they are tested on their own and used inside computed().
import { Instructor, ScheduledClass } from '../core/models';
import { DayOfWeek } from '../core/time';

export interface Load<T> {
  readonly item: T;
  readonly classes: number;
  /** Minutes per week. */
  readonly minutes: number;
}

/** Minutes of all classes in the list. */
export function totalMinutes(classes: readonly ScheduledClass[]): number {
  return classes.reduce((sum, c) => sum + c.duration, 0);
}

/** The classes on one day, in time order. */
export function classesOn(classes: readonly ScheduledClass[], day: DayOfWeek): ScheduledClass[] {
  return classes.filter((c) => c.day === day).sort((a, b) => a.start - b.start);
}

/** One instructor's classes. */
export function classesOf(classes: readonly ScheduledClass[], instructorId: number): ScheduledClass[] {
  return classes.filter((c) => c.instructor.id === instructorId);
}

/** Classes and minutes per instructor, every instructor included (also those with nothing), busiest first. */
export function instructorLoads(classes: readonly ScheduledClass[], instructors: readonly Instructor[]): Load<Instructor>[] {
  return instructors
    .map((instructor) => {
      const own = classesOf(classes, instructor.id);
      return { item: instructor, classes: own.length, minutes: totalMinutes(own) };
    })
    .sort((a, b) => b.minutes - a.minutes || a.item.name.localeCompare(b.item.name));
}
