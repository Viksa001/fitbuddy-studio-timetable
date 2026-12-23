import { computed, Service, signal } from '@angular/core';

// Whether the studio manager has unlocked editing, and the key they typed.
// Until the app has a login, the manager key (the API's API_KEY) is what makes moving classes
// manager-only. It is kept in memory only, so a reload locks editing again, and it is never in
// the code: everything in the frontend bundle is public (Lecture 12).
@Service()
export class ManagerSession {
  readonly key = signal('');
  readonly canEdit = computed(() => this.key() !== '');

  unlock(key: string): void {
    this.key.set(key.trim());
  }

  lock(): void {
    this.key.set('');
  }
}
