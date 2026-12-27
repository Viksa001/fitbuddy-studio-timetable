import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type Role = 'MANAGER' | 'INSTRUCTOR';

/** What POST /auth/login answers. */
export interface LoginUser {
  readonly token: string;
  readonly username: string;
  readonly role: Role;
  /** Only for instructors: which instructor they are. */
  readonly instructorId: number | null;
}

// Who is logged in. Kept in a signal (memory only), like the Lecture 12 security lab:
// no script can read it from localStorage, and a reload logs you out.
@Service()
export class Session {
  private readonly http = inject(HttpClient);

  readonly user = signal<LoginUser | null>(null);
  readonly token = computed(() => this.user()?.token ?? null);
  readonly loggedIn = computed(() => this.user() !== null);
  readonly isManager = computed(() => this.user()?.role === 'MANAGER');

  login(username: string, password: string): Observable<LoginUser> {
    return this.http
      .post<LoginUser>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(tap((user) => this.user.set(user)));
  }

  logout(): void {
    this.user.set(null);
  }

  /** Where this user starts after logging in: the overview, or an instructor's own week. */
  homeUrl(): string {
    const user = this.user();
    return user?.role === 'INSTRUCTOR' ? `/instructors/${user.instructorId}` : '/';
  }
}
