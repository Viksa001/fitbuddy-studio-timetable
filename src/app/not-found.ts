import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// The ** route: any address no other route matched.
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>Page not found</h1>
    <p>There is nothing at this address. <a routerLink="/">Go to the studio overview</a>.</p>
  `,
})
export class NotFound {}
