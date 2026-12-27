import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Session } from '../auth/session';

// /login — the same shape as the login page in the Lecture 12 security lab.
@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  /** ?returnUrl=… : the page the user wanted before they were sent here. */
  readonly returnUrl = input<string>();

  protected readonly error = signal('');
  protected readonly busy = signal(false);

  protected async submit(event: Event, username: HTMLInputElement, password: HTMLInputElement): Promise<void> {
    event.preventDefault();
    this.error.set('');
    this.busy.set(true);
    try {
      await firstValueFrom(this.session.login(username.value.trim(), password.value));
      password.value = '';
      // returnUrl is user input: only follow paths inside this app
      const target = this.returnUrl();
      await this.router.navigateByUrl(target?.startsWith('/') ? target : this.session.homeUrl());
    } catch (error) {
      this.error.set(
        error instanceof HttpErrorResponse && error.status === 401
          ? 'Wrong username or password.'
          : 'Could not reach the server. Try again in a moment.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
