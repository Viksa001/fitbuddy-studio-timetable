import { Routes } from '@angular/router';
import { authGuard, managerGuard, ownWeekGuard } from './auth/guards';

// Every page is lazy-loaded (Lecture 09): its code is downloaded the first time it is opened.
// Everything except the login page needs a login; the overview and the schedule are for the manager.
// The ** route must stay last: routes are matched in order.
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login-page').then((m) => m.LoginPage),
    title: 'Log in · FitBuddy',
  },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [authGuard, managerGuard],
    loadComponent: () => import('./overview/overview-page').then((m) => m.OverviewPage),
    title: 'Overview · FitBuddy',
  },
  {
    path: 'schedule',
    canActivate: [authGuard, managerGuard],
    loadComponent: () => import('./schedule/schedule-page').then((m) => m.SchedulePage),
    title: 'Schedule · FitBuddy',
  },
  {
    // A route with a parameter: /instructors/2 shows instructor 2. :id arrives as the page's id input.
    path: 'instructors/:id',
    canActivate: [authGuard, ownWeekGuard],
    loadComponent: () => import('./instructors/instructor-week-page').then((m) => m.InstructorWeekPage),
    title: 'Instructor · FitBuddy',
  },
  { path: '**', loadComponent: () => import('./not-found').then((m) => m.NotFound), title: 'Not found · FitBuddy' },
];
