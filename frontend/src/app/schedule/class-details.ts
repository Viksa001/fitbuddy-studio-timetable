import { afterNextRender, Component, computed, ElementRef, inject, input, linkedSignal, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScheduledClass } from '../core/models';
import { DAYS, DayOfWeek, formatTime, toMinutes } from '../core/time';
import { DayNamePipe, TimeRangePipe } from '../shared/time-pipes';
import { findClash, isSamePlace, Move, STEP } from './reschedule';

// What the manager or instructor sees after clicking a class on the calendar.
// When editing is unlocked it also has a "Move to" form: the keyboard alternative to dragging
// (the professor asked for one), with the same live clash check.
@Component({
  selector: 'app-class-details',
  imports: [DayNamePipe, TimeRangePipe, RouterLink],
  templateUrl: './class-details.html',
  styleUrl: './class-details.css',
})
export class ClassDetails {
  readonly cls = input.required<ScheduledClass>();
  readonly editable = input(false);
  readonly saving = input(false);
  /** The whole timetable, for the live clash check. */
  readonly timetable = input<readonly ScheduledClass[]>([]);
  readonly closed = output<void>();
  readonly moveTo = output<Move>();

  protected readonly days = DAYS;

  constructor() {
    // When the panel opens, move the keyboard focus to its heading (Lecture 09's auto-focus:
    // afterNextRender waits until the panel is on the page). The panel is above the calendar,
    // so without this the next Tab would go further down the calendar instead of into the panel.
    const host: HTMLElement = inject(ElementRef).nativeElement;
    afterNextRender(() => host.querySelector<HTMLElement>('h2')?.focus());
  }

  // The form starts at the class's current place, and starts again whenever the class changes
  // (another class is opened, or this one was moved): linkedSignal (Lecture 08; Lecture 11 uses it for forms).
  protected readonly day = linkedSignal<DayOfWeek>(() => this.cls().day);
  protected readonly start = linkedSignal(() => this.cls().start);

  protected readonly move = computed<Move>(() => ({ id: this.cls().id, day: this.day(), start: this.start() }));
  protected readonly unchanged = computed(() => isSamePlace(this.cls(), this.move()));

  /** Why the chosen place cannot be used, checked live while the manager changes the form. */
  protected readonly problem = computed(() => {
    if (Number.isNaN(this.start())) return 'Enter a start time.';
    if (this.start() % STEP !== 0) return 'Choose a time in steps of 15 minutes, for example 09:15.';
    return this.unchanged() ? null : findClash(this.timetable(), this.move());
  });

  protected setDay(value: string): void {
    this.day.set(value as DayOfWeek); // the options are exactly the DAYS
  }

  protected setTime(value: string): void {
    this.start.set(toMinutes(value)); // '' or a broken time gives NaN
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.problem() && !this.unchanged() && !this.saving()) this.moveTo.emit(this.move());
  }

  protected formatTime(minutes: number): string {
    return Number.isNaN(minutes) ? '' : formatTime(minutes);
  }
}
