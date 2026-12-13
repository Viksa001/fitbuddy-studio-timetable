import { httpResource } from '@angular/common/http';
import { computed, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { parseBusiestRooms, parseInstructors, parseRooms, parseSchedule } from '../core/studio-dto';

const API = environment.apiUrl;
// The list endpoints are paged (Spring Data). A studio has far fewer than this, so one page is all.
const ALL = { size: 1000 };

// The studio's data, loaded once and shared by every page (the proposal's "studio store").
// Reading is done with httpResource (Lecture 10): each resource has value(), isLoading() and
// error() built in, and reload() to try again.
@Service()
export class StudioStore {
  readonly rooms = httpResource(() => ({ url: `${API}/rooms`, params: ALL }), { parse: parseRooms, defaultValue: [] });
  readonly instructors = httpResource(() => ({ url: `${API}/instructors`, params: ALL }), {
    parse: parseInstructors,
    defaultValue: [],
  });
  readonly schedule = httpResource(() => ({ url: `${API}/schedule`, params: ALL }), {
    parse: parseSchedule,
    defaultValue: [],
  });
  readonly busiestRooms = httpResource(() => `${API}/reports/busiest-rooms`, {
    parse: parseBusiestRooms,
    defaultValue: [],
  });

  // A resource's value() throws in the error state, so pages read these safe versions:
  // the data if it is there, otherwise an empty list (and they check error() to say why).
  readonly roomList = computed(() => (this.rooms.hasValue() ? this.rooms.value() : []));
  readonly instructorList = computed(() => (this.instructors.hasValue() ? this.instructors.value() : []));
  readonly classes = computed(() => (this.schedule.hasValue() ? this.schedule.value() : []));

  /** True when any of the studio's data could not be loaded (server asleep, offline, ...). */
  readonly hasError = computed(
    () => !!(this.rooms.error() || this.instructors.error() || this.schedule.error() || this.busiestRooms.error()),
  );

  /** "Try again": ask the server for everything once more, so no part stays empty after an error. */
  reload(): void {
    this.rooms.reload();
    this.instructors.reload();
    this.schedule.reload();
    this.busiestRooms.reload();
  }
}
