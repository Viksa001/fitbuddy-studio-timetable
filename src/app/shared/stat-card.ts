import { Component, input } from '@angular/core';

// One number with a label, for the row of totals on the overview.
@Component({
  selector: 'app-stat-card',
  template: `
    <p class="value">{{ value() }}</p>
    <p class="label">{{ label() }}</p>
  `,
  styles: `
    :host { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 0.9rem 1.1rem; }
    .value { font-size: 1.8rem; font-weight: 800; margin: 0; }
    .label { color: var(--muted); margin: 0; font-size: 0.9rem; }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
}
