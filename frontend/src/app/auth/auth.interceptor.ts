import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Session } from './session';

// Adds "Authorization: Bearer <token>" to requests to our API when someone is logged in
// (Lecture 10 and the Lecture 12 security lab). The token is never sent to other servers.
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(Session).token();
  if (token === null || !request.url.startsWith(environment.apiUrl)) return next(request);
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// A 401 on a request that had a token means the server does not accept it any more
// (expired, or the server restarted with a new secret): log out and go to the login page.
// A 401 without a token (a wrong password) is left to the login page.
export const unauthorizedInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(Session);
  const router = inject(Router);
  return next(request).pipe(
    catchError((error: unknown) => {
      const rejected = error instanceof HttpErrorResponse && error.status === 401;
      if (rejected && request.headers.has('Authorization') && session.loggedIn()) {
        session.logout();
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
