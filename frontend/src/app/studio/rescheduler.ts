import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { describeError } from '../core/errors';
import { toScheduledClass, toScheduleRequestDto } from '../core/studio-dto';
import { dayLabel, formatTime } from '../core/time';
import { applyMove, findClash, isSamePlace, Move, placeOf } from '../schedule/reschedule';
import { ManagerSession } from './manager-session';
import { StudioStore } from './studio-store';

const API = environment.apiUrl;

/** The last result of a move, for the page to show. */
export interface Notice {
  readonly text: string;
  readonly isError: boolean;
}

// Moving classes on the timetable (the drag on the calendar and the "Move to…" form both end here).
// Only the manager may move classes (ManagerSession); managerKeyInterceptor adds their key to the save.
//
// A move is optimistic (Lecture 11): it shows at once, is saved, and goes back if saving fails.
// Quick repeated moves: a class whose move is still being saved cannot be moved again until the
// server answers. So saves never overlap, and a rollback always returns the class to the place
// the server last confirmed, never to an in-between place.
@Service()
export class Rescheduler {
  private readonly http = inject(HttpClient);
  private readonly store = inject(StudioStore);
  private readonly session = inject(ManagerSession);

  /** Ids of the classes whose move is being saved right now. */
  readonly saving = signal<readonly number[]>([]);
  readonly notice = signal<Notice | null>(null);

  isSaving(id: number): boolean {
    return this.saving().includes(id);
  }

  async move(move: Move): Promise<void> {
    const cls = this.store.classes().find((c) => c.id === move.id);
    if (!cls || !this.session.canEdit() || this.isSaving(move.id) || isSamePlace(cls, move)) return;

    const clash = findClash(this.store.classes(), move);
    if (clash) {
      this.notice.set({ text: `${cls.name} was not moved. ${clash}`, isError: true });
      return;
    }

    const before = placeOf(cls);
    const where = (m: Move) => `${dayLabel(m.day)} ${formatTime(m.start)}`;

    this.store.schedule.update((list) => applyMove(list, move)); // 1. show it now
    this.setSaving(move.id, true);
    this.notice.set({ text: `Saving ${cls.name}…`, isError: false });
    try {
      const answer = await firstValueFrom(
        // 2. tell the server
        this.http.post<unknown>(`${API}/classes/${move.id}/schedule`, toScheduleRequestDto({ ...cls, ...move })),
      );
      // The server's answer is the truth: put the saved class into the list.
      const saved = toScheduledClass(answer);
      if (saved) this.store.schedule.update((list) => list.map((c) => (c.id === saved.id ? saved : c)));
      this.notice.set({ text: `${cls.name} moved to ${where(move)}.`, isError: false });
    } catch (error) {
      this.store.schedule.update((list) => applyMove(list, before)); // 3. it failed: roll back, and say so
      const status = (error as { status?: number }).status;
      if (status === 401) this.session.lock();
      const reason =
        status === 401 ? 'The manager key was not accepted, so editing is locked again.' : describeError(error);
      this.notice.set({ text: `${cls.name} could not be moved and is back at ${where(before)}. ${reason}`, isError: true });
    } finally {
      this.setSaving(move.id, false);
    }
  }

  /** A new array each time: a signal only notices a new value, not a change inside the old one. */
  private setSaving(id: number, saving: boolean): void {
    this.saving.update((ids) => (saving ? [...ids, id] : ids.filter((other) => other !== id)));
  }
}
