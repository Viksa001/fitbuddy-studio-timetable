import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

// The guards only keep the menu and pages tidy. The real protection is the API, which
// refuses changes without a manager's token (401/403).

/** Logged in at all. Otherwise: the login page, and back here afterwards. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(Session).loggedIn()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Pages for the manager. An instructor is sent to their own week instead. */
export const managerGuard: CanActivateFn = () => {
  const session = inject(Session);
  return session.isManager() ? true : inject(Router).parseUrl(session.homeUrl());
};

/** /instructors/:id: the manager can open any week, an instructor only their own. */
export const ownWeekGuard: CanActivateFn = (route) => {
  const session = inject(Session);
  if (session.isManager() || session.user()?.instructorId === Number(route.paramMap.get('id'))) return true;
  return inject(Router).parseUrl(session.homeUrl());
};
