import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { SchedulePage } from './schedule-page';

const API = environment.apiUrl;

// The server's shapes, as the Spring Boot API sends them.
const studioA = { roomId: 1, name: 'Studio A' };
const spin = { roomId: 2, name: 'Spin Room' };
const marko = { instructorId: 2, name: 'Marko Ilievski' };
const bojan = { instructorId: 4, name: 'Bojan Trajkovski' };
const classDto = (id: number, name: string, start: string, room: object, instructor: object) => ({
  fitnessClassId: id, name, dayOfWeek: 'MONDAY', startTime: start, durationMinutes: 45, year: 2026, deleted: false, room, instructor,
});

describe('Schedule page', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'schedule', component: SchedulePage }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  /** Answers the store's four requests the way the API would. */
  async function answer(schedule: object[] | 'fail' = [
    classDto(1, 'HIIT', '18:00:00', studioA, marko),
    classDto(2, 'Spin Express', '18:30:00', spin, bojan),
  ]) {
    TestBed.tick();
    http.expectOne(`${API}/rooms?size=1000`).flush({ content: [studioA, spin] });
    http.expectOne(`${API}/instructors?size=1000`).flush({ content: [marko, bojan] });
    const request = http.expectOne(`${API}/schedule?size=1000`);
    if (schedule === 'fail') request.flush({ error: 'boom' }, { status: 500, statusText: 'Server Error' });
    else request.flush({ content: schedule });
    http.expectOne(`${API}/reports/busiest-rooms`).flush([]);
    await harness.fixture.whenStable();
  }

  const page = () => harness.routeNativeElement as HTMLElement;
  const blocks = () => [...page().querySelectorAll('.block .name')].map((b) => b.textContent);

  it('loads the timetable and draws every class on the calendar', async () => {
    await harness.navigateByUrl('/schedule');
    expect(page().textContent).toContain('Loading the timetable');
    await answer();
    expect(blocks()).toEqual(['HIIT', 'Spin Express']);
    expect(page().querySelector('.summary')?.textContent).toContain('Showing 2 of 2 classes');
  });

  it('places the two overlapping Monday classes side by side', async () => {
    await harness.navigateByUrl('/schedule');
    await answer();
    const slots = [...page().querySelectorAll<HTMLElement>('.slot')];
    expect(slots.map((s) => [s.style.left, s.style.width])).toEqual([
      ['0%', '50%'],
      ['50%', '50%'],
    ]);
  });

  it('filters by the room in the URL', async () => {
    await harness.navigateByUrl('/schedule?room=2');
    await answer();
    expect(blocks()).toEqual(['Spin Express']);
    expect(page().querySelector('.summary')?.textContent).toContain('Showing 1 of 2 classes');
    expect(page().textContent).toContain('Clear filters');
  });

  it('opens the details of a class when it is clicked', async () => {
    await harness.navigateByUrl('/schedule');
    await answer();
    page().querySelector<HTMLButtonElement>('.block')!.click();
    await harness.fixture.whenStable();
    const details = page().querySelector('app-class-details')!.textContent;
    expect(details).toContain('HIIT');
    expect(details).toContain('Monday, 18:00–18:45');
    expect(details).toContain('Marko Ilievski');
  });

  it('says so when no classes are scheduled', async () => {
    await harness.navigateByUrl('/schedule');
    await answer([]);
    expect(page().querySelector('.summary')?.textContent).toContain('No classes are scheduled yet.');
  });

  it('shows an error with a retry button when the server fails', async () => {
    await harness.navigateByUrl('/schedule');
    await answer('fail');
    expect(page().querySelector('[role=alert]')?.textContent).toContain("Some of the studio's data could not be loaded.");
    expect(page().querySelector('[role=alert] button')?.textContent).toContain('Try again');
    expect(blocks()).toEqual([]);
  });

  it('classes cannot be dragged until the manager unlocks editing', async () => {
    await harness.navigateByUrl('/schedule');
    await answer();
    const slots = () => [...page().querySelectorAll('.slot')];
    expect(slots().every((s) => s.classList.contains('cdk-drag-disabled'))).toBe(true);

    const key = page().querySelector<HTMLInputElement>('input[type=password]')!;
    expect(page().querySelector('label')?.textContent).toContain('Manager key'); // the key field is labelled
    key.value = 'the-key';
    page().querySelector('form.unlock')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await harness.fixture.whenStable();

    expect(page().textContent).toContain('Editing is on');
    expect(slots().some((s) => s.classList.contains('cdk-drag-disabled'))).toBe(false);
    expect(page().querySelector('.drag-status')?.textContent).toContain('Drag a class to another day or time');

    page().querySelector<HTMLButtonElement>('.editing button')!.click(); // Lock
    await harness.fixture.whenStable();
    expect(slots().every((s) => s.classList.contains('cdk-drag-disabled'))).toBe(true);
  });

  it('moves a class with the keyboard form, checking for clashes as the manager types', async () => {
    await harness.navigateByUrl('/schedule');
    await answer(); // Monday: HIIT 18:00–18:45 in Studio A (Marko), Spin Express 18:30–19:15 in the Spin Room (Bojan)
    const key = page().querySelector<HTMLInputElement>('input[type=password]')!;
    key.value = 'the-key';
    page().querySelector('form.unlock')!.dispatchEvent(new Event('submit', { cancelable: true }));
    page().querySelector<HTMLButtonElement>('.block')!.click(); // open HIIT
    await harness.fixture.whenStable();

    const form = () => page().querySelector<HTMLFormElement>('form.move')!;
    const moveButton = () => form().querySelector<HTMLButtonElement>('button[type=submit]')!;
    const time = form().querySelector<HTMLInputElement>('input[type=time]')!;
    expect(time.value).toBe('18:00');
    expect(moveButton().disabled).toBe(true); // nothing changed yet

    // Spin Express is Bojan's in another room, so moving HIIT on top of it is allowed...
    time.value = '18:30';
    time.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(form().querySelector('.check')?.textContent).toContain('Free: Monday, 18:30–19:15');

    // ...but a time that is not a quarter is refused before anything is sent.
    time.value = '18:20';
    time.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(form().querySelector('.check')?.textContent).toContain('steps of 15 minutes');
    expect(moveButton().disabled).toBe(true);

    const day = form().querySelector<HTMLSelectElement>('select')!;
    day.value = 'FRIDAY';
    day.dispatchEvent(new Event('change'));
    time.value = '09:15';
    time.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(moveButton().disabled).toBe(false);
    form().dispatchEvent(new Event('submit', { cancelable: true }));
    await harness.fixture.whenStable();

    // Optimistic: the details already show Friday while the save is on its way.
    expect(page().querySelector('app-class-details')?.textContent).toContain('Friday, 09:15–10:00');
    const save = http.expectOne({ method: 'POST', url: `${API}/classes/1/schedule` });
    expect(save.request.body).toEqual({
      dayOfWeek: 'FRIDAY', startTime: '09:15:00', durationMinutes: 45, room: { roomId: 1 }, instructor: { instructorId: 2 },
    });
    save.flush({ ...classDto(1, 'HIIT', '09:15:00', studioA, marko), dayOfWeek: 'FRIDAY' });
    await new Promise((resolve) => setTimeout(resolve)); // let the save's promise finish
    await harness.fixture.whenStable();
    expect(page().querySelector('.notice')?.textContent).toContain('HIIT moved to Friday 09:15.');
  });

  it('Try again asks the server for everything again, and the page recovers', async () => {
    await harness.navigateByUrl('/schedule');
    await answer('fail');
    page().querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    await answer(); // all four requests are sent again, and this time they succeed
    expect(page().querySelector('[role=alert]')).toBeNull();
    expect(blocks()).toEqual(['HIIT', 'Spin Express']);
    expect(page().querySelectorAll('select option').length).toBe(6); // "All" + 2 rooms, "All" + 2 instructors
  });
});
