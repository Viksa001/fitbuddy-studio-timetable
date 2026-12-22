import { Routes } from '@angular/router';

// Every page is lazy-loaded (Lecture 09): its code is downloaded the first time it is opened.
// The ** route must stay last: routes are matched in order.
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./overview/overview-page').then((m) => m.OverviewPage),
    title: 'Overview · FitBuddy',
  },
  {
    path: 'schedule',
    loadComponent: () => import('./schedule/schedule-page').then((m) => m.SchedulePage),
    title: 'Schedule · FitBuddy',
  },
  {
    // A route with a parameter: /instructors/2 shows instructor 2. :id arrives as the page's id input.
    path: 'instructors/:id',
    loadComponent: () => import('./instructors/instructor-week-page').then((m) => m.InstructorWeekPage),
    title: 'Instructor · FitBuddy',
  },
  { path: '**', loadComponent: () => import('./not-found').then((m) => m.NotFound), title: 'Not found · FitBuddy' },
];
