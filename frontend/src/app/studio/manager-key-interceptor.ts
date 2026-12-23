import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ManagerSession } from './manager-session';

// Adds the manager key to every request that changes data (Lecture 10: the usual shape of an auth
// interceptor). Reading (GET) is public and never carries the key. A request is immutable, so the
// header goes on a copy (clone). When the app gets a login, this is where the token will go.
export const managerKeyInterceptor: HttpInterceptorFn = (request, next) => {
  const key = inject(ManagerSession).key();
  const changesData = request.method !== 'GET';
  return next(key && changesData ? request.clone({ setHeaders: { 'X-API-Key': key } }) : request);
};
