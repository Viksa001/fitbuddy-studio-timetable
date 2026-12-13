import { Component, computed, input } from '@angular/core';
import { BusyRoom } from '../core/models';
import { roomColor } from '../shared/room-colors';

// The busiest-rooms report as horizontal bars, drawn with plain HTML and CSS (no chart library).
// The longest bar is the busiest room; the others are scaled to it.
@Component({
  selector: 'app-busiest-rooms',
  template: `
    <ol>
      @for (room of rooms(); track room.id) {
        <li>
          <span class="name">{{ room.name }}</span>
          <span class="track" aria-hidden="true">
            <span class="bar" [style.width.%]="(room.minutes / max()) * 100" [style.background-color]="color(room.id)"></span>
          </span>
          <span class="minutes">{{ room.minutes }} min</span>
        </li>
      } @empty {
        <li class="empty">No classes are booked yet.</li>
      }
    </ol>
  `,
  styles: `
    ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.6rem; }
    li { display: grid; grid-template-columns: 7.5rem 1fr 4.5rem; align-items: center; gap: 0.75rem; }
    .track { background: var(--bg); border-radius: 999px; height: 0.8rem; overflow: hidden; }
    .bar { display: block; height: 100%; border-radius: 999px; }
    .minutes { text-align: right; font-variant-numeric: tabular-nums; color: var(--muted); }
    li.empty { display: block; color: var(--muted); }
  `,
})
export class BusiestRooms {
  readonly rooms = input.required<readonly BusyRoom[]>();
  // At least 1, so an all-zero report does not divide by zero.
  protected readonly max = computed(() => Math.max(1, ...this.rooms().map((r) => r.minutes)));

  protected color(roomId: number): string {
    return roomColor(roomId).line;
  }
}
