import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: query parameters arrive as component inputs (?room=2 → input room).
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient uses fetch by default in Angular 22.
    provideHttpClient(),
  ],
};
