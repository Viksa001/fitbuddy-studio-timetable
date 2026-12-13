import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { ScheduledClass } from '../core/models';
import { DAYS, dayLabel, dayOf, formatTime } from '../core/time';
import { roomColor } from '../shared/room-colors';
import { DayNamePipe, TimeRangePipe } from '../shared/time-pipes';
import { classesOn } from '../studio/stats';
import { layoutDay, visibleRange } from './calendar-layout';

/** Height of one hour on screen. Every position is minutes × HOUR_PX / 60. */
const HOUR_PX = 56; // the hour lines in week-calendar.css use the same number

// The Monday–Sunday timetable. Each class sits at its start time with a height matching its
// duration, coloured by room; overlapping classes are placed side by side (layoutDay); a line
// marks the current time. It only draws what it is given: filtering happens in the parent.
@Component({
  selector: 'app-week-calendar',
  imports: [DayNamePipe, TimeRangePipe],
  templateUrl: './week-calendar.html',
  styleUrl: './week-calendar.css',
})
export class WeekCalendar {
  readonly classes = input.required<readonly ScheduledClass[]>();
  readonly selectedId = input<number>();
  readonly selected = output<ScheduledClass>();

  protected readonly days = DAYS;

  // The clock, updated every minute, for the "now" line and today's column (Lecture 07's Clock).
  private readonly now = signal(new Date());
  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected readonly range = computed(() => visibleRange(this.classes()));
  protected readonly height = computed(() => ((this.range().to - this.range().from) / 60) * HOUR_PX);
  protected readonly hours = computed(() => {
    const { from, to } = this.range();
    return Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60);
  });

  /** For each day, its classes with their column and width. */
  protected readonly columns = computed(() =>
    DAYS.map((day) => ({ day, placed: layoutDay(classesOn(this.classes(), day)) })),
  );

  protected readonly today = computed(() => dayOf(this.now()));
  /** Where the "now" line goes, or null when the current time is outside the visible hours. */
  protected readonly nowTop = computed(() => {
    const minutes = this.now().getHours() * 60 + this.now().getMinutes();
    const { from, to } = this.range();
    return minutes >= from && minutes <= to ? this.top(minutes) : null;
  });

  protected top(minutes: number): number {
    return ((minutes - this.range().from) / 60) * HOUR_PX;
  }

  protected blockHeight(duration: number): number {
    return (duration / 60) * HOUR_PX;
  }

  protected color(roomId: number) {
    return roomColor(roomId);
  }

  protected label(cls: ScheduledClass): string {
    const until = formatTime(cls.start + cls.duration);
    return `${cls.name}, ${dayLabel(cls.day)} ${formatTime(cls.start)} to ${until}, ${cls.room.name}, ${cls.instructor.name}`;
  }

  protected formatTime(minutes: number): string {
    return formatTime(minutes);
  }
}
