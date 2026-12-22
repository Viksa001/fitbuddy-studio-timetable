import { Component, input } from '@angular/core';
import { ScheduledClass } from '../core/models';
import { DayNamePipe, TimeRangePipe } from './time-pipes';
import { roomColor } from './room-colors';

// A compact list of classes: today's classes on the overview, an instructor's week.
@Component({
  selector: 'app-class-list',
  imports: [TimeRangePipe, DayNamePipe],
  template: `
    <ul>
      @for (cls of classes(); track cls.id) {
        <li [style.border-left-color]="color(cls.room.id)">
          <span class="when">
            @if (showDay()) {
              {{ cls.day | dayName: 'short' }}
            }
            {{ cls | timeRange }}
          </span>
          <span class="name">{{ cls.name }}</span>
          <span class="where">{{ cls.room.name }} · {{ cls.instructor.name }}</span>
        </li>
      } @empty {
        <li class="empty">{{ emptyText() }}</li>
      }
    </ul>
  `,
  styles: `
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem; }
    li { display: grid; grid-template-columns: 9rem 1fr; gap: 0 0.75rem; padding: 0.4rem 0.7rem; border-left: 4px solid; background: var(--bg); border-radius: 6px; }
    .when { font-variant-numeric: tabular-nums; color: var(--muted); grid-row: span 2; align-self: center; }
    .name { font-weight: 700; }
    .where { color: var(--muted); font-size: 0.9rem; }
    li.empty { display: block; border-left: none; color: var(--muted); }
  `,
})
export class ClassList {
  readonly classes = input.required<readonly ScheduledClass[]>();
  /** Show the day before the time, for lists that cover the whole week. */
  readonly showDay = input(false);
  readonly emptyText = input('No classes.');

  protected color(roomId: number): string {
    return roomColor(roomId).line;
  }
}
