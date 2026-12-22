import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { InstructorWeekPage } from './instructor-week-page';

const API = environment.apiUrl;

const studioA = { roomId: 1, name: 'Studio A' };
const marko = { instructorId: 2, name: 'Marko Ilievski' };
const ana = { instructorId: 1, name: 'Ana Petrovska' };
const classDto = (id: number, name: string, day: string, start: string, instructor: object) => ({
  fitnessClassId: id, name, dayOfWeek: day, startTime: start, durationMinutes: 60, year: 2026, deleted: false, room: studioA, instructor,
});

describe('Instructor week page (/instructors/:id)', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'instructors/:id', component: InstructorWeekPage }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  async function answer() {
    TestBed.tick();
    http.expectOne(`${API}/rooms?size=1000`).flush({ content: [studioA] });
    http.expectOne(`${API}/instructors?size=1000`).flush({ content: [marko, ana] });
    http.expectOne(`${API}/schedule?size=1000`).flush({
      content: [
        classDto(1, 'HIIT', 'MONDAY', '18:00:00', marko),
        classDto(2, 'Morning Yoga', 'MONDAY', '07:00:00', ana),
        classDto(3, 'Family HIIT', 'SUNDAY', '11:00:00', marko),
      ],
    });
    http.expectOne(`${API}/reports/busiest-rooms`).flush([]);
    await harness.fixture.whenStable();
  }

  const page = () => harness.routeNativeElement as HTMLElement;

  it("shows only that instructor's classes, with their weekly hours", async () => {
    await harness.navigateByUrl('/instructors/2');
    expect(page().textContent).toContain('Loading the week');
    await answer();
    expect(page().querySelector('h1')?.textContent).toBe('Marko Ilievski');
    expect(page().textContent).toContain('2 classes · 2 hours per week');
    const names = [...page().querySelectorAll('.block .name')].map((b) => b.textContent);
    expect(names).toEqual(['HIIT', 'Family HIIT']);
    expect(page().querySelector('app-class-list')?.textContent).toContain('Sun');
  });

  it('says so when no instructor has that id', async () => {
    await harness.navigateByUrl('/instructors/99');
    await answer();
    expect(page().querySelector('h1')?.textContent).toBe('Instructor not found');
    expect(page().textContent).toContain('There is no instructor #99');
  });

  it('treats an id that is not a number as not found', async () => {
    await harness.navigateByUrl('/instructors/abc');
    await answer();
    expect(page().querySelector('h1')?.textContent).toBe('Instructor not found');
  });
});
