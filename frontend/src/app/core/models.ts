// The client model: what components work with. The server's shapes (DTOs) are in studio-dto.ts,
// and only the mapping functions there know about them. Properties are readonly so that a
// component cannot mutate shared data by accident (Lecture 09: the mutation bug).
import { DayOfWeek } from './time';

export interface Room {
  readonly id: number;
  readonly name: string;
}

export interface Instructor {
  readonly id: number;
  readonly name: string;
}

/** A class that has a place on the weekly timetable. */
export interface ScheduledClass {
  readonly id: number;
  readonly name: string;
  readonly year: number;
  readonly day: DayOfWeek;
  /** Minutes since midnight: 18:30 is 1110. */
  readonly start: number;
  /** Length in minutes (30–90). */
  readonly duration: number;
  readonly room: Room;
  readonly instructor: Instructor;
}

/** One row of the busiest-rooms report. */
export interface BusyRoom {
  readonly id: number;
  readonly name: string;
  /** Minutes booked per week. */
  readonly minutes: number;
}
