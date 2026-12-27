import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor, unauthorizedInterceptor } from './auth/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: query parameters arrive as component inputs (?room=2 → input room).
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient uses fetch by default in Angular 22. authInterceptor adds the login token,
    // unauthorizedInterceptor logs out when the server no longer accepts it.
    provideHttpClient(withInterceptors([authInterceptor, unauthorizedInterceptor])),
  ],
};
