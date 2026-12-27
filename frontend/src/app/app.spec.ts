import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Session } from './auth/session';

describe('App shell', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] }));

  async function menu() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav a')].map((a) => a.textContent!.trim());
  }

  it('shows no menu before logging in', async () => {
    expect(await menu()).toEqual([]);
  });

  it('shows the manager the overview and the schedule', async () => {
    TestBed.inject(Session).user.set({ token: 't', username: 'manager', role: 'MANAGER', instructorId: null });
    expect(await menu()).toEqual(['Overview', 'Schedule']);
  });

  it('shows an instructor only their own week', async () => {
    TestBed.inject(Session).user.set({ token: 't', username: 'instructor', role: 'INSTRUCTOR', instructorId: 1 });
    expect(await menu()).toEqual(['My week']);
  });
});
