import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { authInterceptor } from '../auth/auth.interceptor';
import { Session } from '../auth/session';
import { Rescheduler } from './rescheduler';
import { StudioStore } from './studio-store';

const API = environment.apiUrl;

const studioA = { roomId: 1, name: 'Studio A' };
const loft = { roomId: 4, name: 'Yoga Loft' };
const ana = { instructorId: 1, name: 'Ana Petrovska' };
const marko = { instructorId: 2, name: 'Marko Ilievski' };
const classDto = (id: number, name: string, day: string, start: string, room: object, instructor: object) => ({
  fitnessClassId: id, name, dayOfWeek: day, startTime: start, durationMinutes: 60, year: 2026, deleted: false, room, instructor,
});
// Monday: Pilates 09:00–10:00 (Ana) and Yoga 11:00–12:00 (Marko), both in Studio A.
const pilates = classDto(1, 'Pilates', 'MONDAY', '09:00:00', studioA, ana);
const yoga = classDto(2, 'Yoga', 'MONDAY', '11:00:00', studioA, marko);

describe('Rescheduler', () => {
  let http: HttpTestingController;
  let store: StudioStore;
  let rescheduler: Rescheduler;
  let session: Session;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(StudioStore);
    rescheduler = TestBed.inject(Rescheduler);
    session = TestBed.inject(Session);
    TestBed.tick();
    http.expectOne(`${API}/rooms?size=1000`).flush({ content: [studioA, loft] });
    http.expectOne(`${API}/instructors?size=1000`).flush({ content: [ana, marko] });
    http.expectOne(`${API}/schedule?size=1000`).flush({ content: [pilates, yoga] });
    http.expectOne(`${API}/reports/busiest-rooms`).flush([]);
    TestBed.tick(); // the store has its data now
  });

  afterEach(() => http.verify());

  const placeOf = (id: number) => {
    const c = store.classes().find((x) => x.id === id)!;
    return `${c.day} ${c.start}`;
  };
  const saveRequest = (id: number) => http.expectOne({ method: 'POST', url: `${API}/classes/${id}/schedule` });
  const fail = (status: number, message = 'boom') => ({ status, statusText: 'Error', body: { status, error: message } });

  const logInAs = (role: 'MANAGER' | 'INSTRUCTOR') =>
    session.user.set({ token: 'the-token', username: role.toLowerCase(), role, instructorId: role === 'MANAGER' ? null : 1 });

  it('does nothing unless a manager is logged in', async () => {
    logInAs('INSTRUCTOR');
    await rescheduler.move({ id: 1, day: 'WEDNESDAY', start: 600 });
    http.expectNone(`${API}/classes/1/schedule`);
    expect(placeOf(1)).toBe('MONDAY 540');
  });

  it('shows the move at once, then saves it with the login token', async () => {
    logInAs('MANAGER');
    const done = rescheduler.move({ id: 1, day: 'WEDNESDAY', start: 600 });

    expect(placeOf(1)).toBe('WEDNESDAY 600'); // optimistic: before the server answers
    expect(rescheduler.isSaving(1)).toBe(true);

    const request = saveRequest(1);
    expect(request.request.headers.get('Authorization')).toBe('Bearer the-token');
    expect(request.request.body).toEqual({
      dayOfWeek: 'WEDNESDAY', startTime: '10:00:00', durationMinutes: 60, room: { roomId: 1 }, instructor: { instructorId: 1 },
    });
    request.flush(classDto(1, 'Pilates', 'WEDNESDAY', '10:00:00', studioA, ana));
    await done;

    expect(placeOf(1)).toBe('WEDNESDAY 600');
    expect(rescheduler.isSaving(1)).toBe(false);
    expect(rescheduler.notice()).toEqual({ text: 'Pilates moved to Wednesday 10:00.', isError: false });
  });

  it('puts the class back and says why when saving fails', async () => {
    logInAs('MANAGER');
    const done = rescheduler.move({ id: 1, day: 'WEDNESDAY', start: 600 });
    const { body, ...options } = fail(409, 'The slot is already taken!');
    saveRequest(1).flush(body, options);
    await done;

    expect(placeOf(1)).toBe('MONDAY 540');
    expect(rescheduler.notice()).toEqual({
      text: 'Pilates could not be moved and is back at Monday 09:00. The slot is already taken!',
      isError: true,
    });
  });

  it('refuses a clashing move without asking the server', async () => {
    logInAs('MANAGER');
    await rescheduler.move({ id: 1, day: 'MONDAY', start: 11 * 60 + 30 }); // on top of Yoga in Studio A
    http.expectNone(`${API}/classes/1/schedule`);
    expect(placeOf(1)).toBe('MONDAY 540');
    expect(rescheduler.notice()).toEqual({
      text: 'Pilates was not moved. Studio A is already booked then: Yoga, Monday 11:00–12:00.',
      isError: true,
    });
  });

  it('a second quick move of the same class waits; if the first save fails, the class goes back to where it started', async () => {
    logInAs('MANAGER');
    const first = rescheduler.move({ id: 1, day: 'TUESDAY', start: 600 }); // Monday → Tuesday, saving…
    await rescheduler.move({ id: 1, day: 'FRIDAY', start: 600 }); // ignored while the first save runs
    expect(placeOf(1)).toBe('TUESDAY 600');

    const { body, ...options } = fail(500);
    saveRequest(1).flush(body, options); // only one request was sent
    await first;

    expect(placeOf(1)).toBe('MONDAY 540'); // back to the start, not to an in-between place
    http.expectNone(`${API}/classes/1/schedule`);
  });

  it('rolling back one class keeps another class that was moved and saved meanwhile', async () => {
    logInAs('MANAGER');
    const pilatesMove = rescheduler.move({ id: 1, day: 'TUESDAY', start: 600 });
    const yogaMove = rescheduler.move({ id: 2, day: 'SUNDAY', start: 600 });
    const requests = http.match({ method: 'POST' });
    expect(requests.length).toBe(2);

    requests[1]!.flush(classDto(2, 'Yoga', 'SUNDAY', '10:00:00', studioA, marko));
    const { body, ...options } = fail(500);
    requests[0]!.flush(body, options);
    await Promise.all([pilatesMove, yogaMove]);

    expect(placeOf(1)).toBe('MONDAY 540');
    expect(placeOf(2)).toBe('SUNDAY 600');
  });

  it('puts the class back and shows the API message when the server refuses (403)', async () => {
    logInAs('MANAGER');
    const done = rescheduler.move({ id: 1, day: 'TUESDAY', start: 600 });
    const { body, ...options } = fail(403, 'Only a manager can change the timetable');
    saveRequest(1).flush(body, options);
    await done;

    expect(placeOf(1)).toBe('MONDAY 540');
    expect(rescheduler.notice()?.text).toBe(
      'Pilates could not be moved and is back at Monday 09:00. Only a manager can change the timetable',
    );
  });
});
