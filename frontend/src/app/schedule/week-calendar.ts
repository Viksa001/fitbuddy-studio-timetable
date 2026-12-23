import { CdkDrag, CdkDragDrop, CdkDragMove, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { ScheduledClass } from '../core/models';
import { DAYS, DayOfWeek, dayLabel, dayOf, formatTime } from '../core/time';
import { roomColor } from '../shared/room-colors';
import { DayNamePipe, TimeRangePipe } from '../shared/time-pipes';
import { classesOn } from '../studio/stats';
import { layoutDay, visibleRange } from './calendar-layout';
import { findClash, Move, startAfterDrag } from './reschedule';

/** Height of one hour on screen. Every position is minutes × HOUR_PX / 60. */
const HOUR_PX = 56; // the hour lines in week-calendar.css use the same number

// The Monday–Sunday timetable. Each class sits at its start time with a height matching its
// duration, coloured by room; overlapping classes are placed side by side (layoutDay); a line
// marks the current time. It only draws what it is given: filtering happens in the parent.
//
// When `editable` is on, classes can be dragged to another day or time (Lecture 12: the CDK's
// cdkDropList and cdkDrag). Each day column is a drop list; cdkDropListGroup connects the seven.
// The calendar does not save anything: it emits `moved`, and the parent decides.
@Component({
  selector: 'app-week-calendar',
  imports: [DayNamePipe, TimeRangePipe, CdkDropListGroup, CdkDropList, CdkDrag],
  templateUrl: './week-calendar.html',
  styleUrl: './week-calendar.css',
})
export class WeekCalendar {
  readonly classes = input.required<readonly ScheduledClass[]>();
  readonly selectedId = input<number>();
  readonly selected = output<ScheduledClass>();

  readonly editable = input(false);
  /** Ids of classes whose move is being saved: they cannot be dragged until the server answers. */
  readonly savingIds = input<readonly number[]>([]);
  /** The whole timetable, for the live clash check (the calendar may show only a filtered part). */
  readonly timetable = input<readonly ScheduledClass[]>([]);
  readonly moved = output<Move>();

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

  // ---- Dragging ----

  /** The class being dragged, the day column the pointer is over, and how far it moved down. */
  private readonly drag = signal<{ cls: ScheduledClass; day: DayOfWeek; dy: number } | null>(null);

  /** Where the class would land if dropped now, and whether that place clashes (the live check). */
  protected readonly preview = computed(() => {
    const drag = this.drag();
    if (!drag) return null;
    const move: Move = { id: drag.cls.id, day: drag.day, start: startAfterDrag(drag.cls.start, drag.dy, HOUR_PX) };
    return { ...move, duration: drag.cls.duration, clash: findClash(this.timetable(), move) };
  });

  protected dragStarted(cls: ScheduledClass): void {
    this.drag.set({ cls, day: cls.day, dy: 0 });
  }

  protected dragEntered(day: DayOfWeek): void {
    this.drag.update((drag) => (drag ? { ...drag, day } : null));
  }

  protected dragMoved(event: CdkDragMove): void {
    this.drag.update((drag) => (drag ? { ...drag, dy: event.distance.y } : null));
  }

  /**
   * The class was dropped. The new day is the column it was dropped on (its cdkDropListData);
   * the new start is the old start plus the distance dragged, snapped to 15 minutes.
   * The CDK puts the element back where it was; the parent moves the class in the data.
   */
  protected dropped(event: CdkDragDrop<DayOfWeek, DayOfWeek, ScheduledClass>): void {
    this.drag.set(null);
    if (!event.isPointerOverContainer) return; // dropped outside the calendar: nothing happens
    const cls = event.item.data;
    this.moved.emit({ id: cls.id, day: event.container.data, start: startAfterDrag(cls.start, event.distance.y, HOUR_PX) });
  }

  protected dragEnded(): void {
    this.drag.set(null);
  }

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
