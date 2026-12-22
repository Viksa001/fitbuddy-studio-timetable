import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { roomColor } from '../shared/room-colors';
import { Rescheduler } from '../studio/rescheduler';
import { StudioStore } from '../studio/studio-store';
import { ClassDetails } from './class-details';
import { Move } from './reschedule';
import { WeekCalendar } from './week-calendar';

/** A query parameter like "3" as an id, or undefined if it is missing or not a whole number. */
function toId(value: string | undefined): number | undefined {
  const id = Number(value);
  return value && Number.isInteger(id) ? id : undefined;
}

// /schedule?room=2&instructor=3 — the weekly calendar, filtered by room and instructor.
// The filters live in the URL (Lecture 09: "the URL is the state"): a filtered view can be
// bookmarked, shared and survives a reload. The query parameters arrive as inputs.
// A manager can unlock editing and then drag classes to move them (see Rescheduler).
@Component({
  selector: 'app-schedule-page',
  imports: [WeekCalendar, ClassDetails, RouterLink],
  templateUrl: './schedule-page.html',
  styleUrl: './schedule-page.css',
})
export class SchedulePage {
  readonly room = input<string>();
  readonly instructor = input<string>();

  protected readonly store = inject(StudioStore);
  protected readonly rescheduler = inject(Rescheduler);
  private readonly router = inject(Router);

  protected readonly roomId = computed(() => toId(this.room()));
  protected readonly instructorId = computed(() => toId(this.instructor()));
  protected readonly filtered = computed(() => this.roomId() !== undefined || this.instructorId() !== undefined);

  protected readonly visible = computed(() => {
    const roomId = this.roomId();
    const instructorId = this.instructorId();
    return this.store
      .classes()
      .filter((c) => (roomId === undefined || c.room.id === roomId) && (instructorId === undefined || c.instructor.id === instructorId));
  });

  /** The class whose details are open. Looked up again in the latest data, so it is never stale. */
  protected readonly selectedId = signal<number | undefined>(undefined);
  protected readonly selectedClass = computed(() => this.store.classes().find((c) => c.id === this.selectedId()));

  /** Changing a filter changes the URL; the input, and so the calendar, follow. */
  protected filter(name: 'room' | 'instructor', value: string): void {
    void this.router.navigate(['/schedule'], { queryParams: { [name]: value || null }, queryParamsHandling: 'merge' });
  }

  /** The clash check, handed to the calendar for its live preview while dragging. */
  protected readonly check = (move: Move) => this.rescheduler.check(move);

  /** The manager typed the key and pressed Unlock (a template reference variable, as in Lecture 09). */
  protected unlock(event: Event, keyInput: HTMLInputElement): void {
    event.preventDefault();
    if (!keyInput.value.trim()) return;
    this.rescheduler.unlock(keyInput.value);
    keyInput.value = '';
  }

  protected color(roomId: number): string {
    return roomColor(roomId).line;
  }
}
