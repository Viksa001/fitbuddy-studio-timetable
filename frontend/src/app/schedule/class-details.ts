import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScheduledClass } from '../core/models';
import { DayNamePipe, TimeRangePipe } from '../shared/time-pipes';

// What the manager or instructor sees after clicking a class on the calendar.
@Component({
  selector: 'app-class-details',
  imports: [DayNamePipe, TimeRangePipe, RouterLink],
  template: `
    <section class="card" aria-labelledby="class-details-title">
      <header>
        <h2 id="class-details-title">{{ cls().name }}</h2>
        <button type="button" (click)="closed.emit()" aria-label="Close the class details">×</button>
      </header>
      <dl>
        <dt>When</dt>
        <dd>{{ cls().day | dayName }}, {{ cls() | timeRange }}</dd>
        <dt>Duration</dt>
        <dd>{{ cls().duration }} minutes</dd>
        <dt>Room</dt>
        <dd>{{ cls().room.name }}</dd>
        <dt>Instructor</dt>
        <dd><a [routerLink]="['/instructors', cls().instructor.id]">{{ cls().instructor.name }}</a></dd>
        <dt>Year</dt>
        <dd>{{ cls().year }}</dd>
        <dt>Class ID</dt>
        <dd>#{{ cls().id }}</dd>
      </dl>
    </section>
  `,
  styles: `
    header { display: flex; justify-content: space-between; align-items: start; }
    header button { border: none; background: none; font-size: 1.4rem; line-height: 1; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.3rem 1rem; margin: 0; }
    dt { color: var(--muted); }
    dd { margin: 0; font-weight: 600; }
  `,
})
export class ClassDetails {
  readonly cls = input.required<ScheduledClass>();
  readonly closed = output<void>();
}
