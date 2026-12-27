// The login with the app's real routes, guards and interceptors (like the login-flow test in the
// Lecture 12 security lab). HttpTestingController plays the API.
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { environment } from '../../environments/environment';
import { routes } from '../app.routes';
import { authInterceptor, unauthorizedInterceptor } from './auth.interceptor';
import { Session } from './session';

const API = environment.apiUrl;
const manager = { token: 'manager-token', username: 'manager', role: 'MANAGER', instructorId: null };
const ana = { token: 'ana-token', username: 'instructor', role: 'INSTRUCTOR', instructorId: 1 };

describe('login', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  const url = () => TestBed.inject(Router).url;
  const page = () => harness.routeNativeElement as HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([authInterceptor, unauthorizedInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  async function logIn(username: string, password: string, answer: object | 'wrong') {
    page().querySelector<HTMLInputElement>('input[autocomplete=username]')!.value = username;
    page().querySelector<HTMLInputElement>('input[type=password]')!.value = password;
    page().querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const request = http.expectOne(`${API}/auth/login`);
    expect(request.request.body).toEqual({ username, password });
    if (answer === 'wrong') request.flush({ status: 401, error: 'Wrong username or password' }, { status: 401, statusText: 'Unauthorized' });
    else request.flush(answer);
    await settle();
  }

  // Wait for the navigation, answering the timetable requests of the page that opened with empty lists.
  async function settle() {
    for (let i = 0; i < 10; i++) {
      await new Promise((resolve) => setTimeout(resolve, 20));
      for (const request of http.match((r) => r.method === 'GET')) {
        request.flush(request.request.url.includes('/reports/') ? [] : { content: [] });
      }
    }
    await harness.fixture.whenStable();
  }

  it('sends a logged-out user to the login page, remembering where they wanted to go', async () => {
    await harness.navigateByUrl('/schedule');
    expect(url()).toBe('/login?returnUrl=%2Fschedule');
    expect(page().querySelector('h1')?.textContent).toBe('Log in');
  });

  it('a wrong password shows a message and stays on the login page', async () => {
    await harness.navigateByUrl('/schedule');
    await logIn('manager', 'nope', 'wrong');
    expect(page().querySelector('[role=alert]')?.textContent).toContain('Wrong username or password.');
    expect(url()).toBe('/login?returnUrl=%2Fschedule');
    expect(TestBed.inject(Session).loggedIn()).toBe(false);
  });

  it('the manager logs in and goes back to the page they wanted', async () => {
    await harness.navigateByUrl('/schedule');
    await logIn('manager', 'manager123', manager);
    expect(url()).toBe('/schedule');
  });

  it('an instructor starts on their own week and cannot open the manager pages or other weeks', async () => {
    await harness.navigateByUrl('/login');
    await logIn('instructor', 'instructor123', ana);
    expect(url()).toBe('/instructors/1');

    await harness.navigateByUrl('/schedule');
    expect(url()).toBe('/instructors/1');
    await harness.navigateByUrl('/');
    expect(url()).toBe('/instructors/1');
    await harness.navigateByUrl('/instructors/2');
    expect(url()).toBe('/instructors/1');
  });

  it('sends the token to the API, and logs out when the API no longer accepts it (401)', async () => {
    await harness.navigateByUrl('/login');
    await logIn('manager', 'manager123', manager);

    TestBed.inject(HttpClient).post(`${API}/classes/1/schedule`, {}).subscribe({ error: () => {} });
    const save = http.expectOne(`${API}/classes/1/schedule`);
    expect(save.request.headers.get('Authorization')).toBe('Bearer manager-token');
    save.flush({ status: 401, error: 'Your login has expired' }, { status: 401, statusText: 'Unauthorized' });
    await settle();

    expect(TestBed.inject(Session).loggedIn()).toBe(false);
    expect(url()).toContain('/login');
  });

  it('never sends the token to another server', async () => {
    TestBed.inject(Session).user.set(manager as never);
    TestBed.inject(HttpClient).get('https://example.com/data').subscribe();
    expect(http.expectOne('https://example.com/data').request.headers.has('Authorization')).toBe(false);
  });
});
