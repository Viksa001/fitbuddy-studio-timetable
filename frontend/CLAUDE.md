You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

## Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- Do NOT import `CommonModule`, import only the directives and pipes the template uses, such as `AsyncPipe` or `DatePipe`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Project rules (FitBuddy Studio Timetable)

- This is a university project (Internet Programming, UACS). Use only what the course covered up to
  Lecture 12: standalone components, signals (`signal`, `computed`, `linkedSignal`, `effect`),
  `@Service()` + `inject()`, routing with `withComponentInputBinding()` and functional guards,
  `HttpClient` + functional interceptors, `httpResource`, Vitest, optimistic updates with
  rollback (Lecture 11), and `@angular/cdk/drag-drop` for dragging (Lecture 12). Keep the code simple.
- Forms: template reference variables (`#name`) and `(submit)`, as in the Lecture 09/10 solutions.
  Do not add Signal Forms or Reactive Forms yet.
- Put page templates in their own `.html` file (`templateUrl`); tiny components may stay inline.
- The API base URL is `environment.apiUrl` (`src/environments/`); never hard-code it.
- Components never see the server's shapes: map every response with the functions in
  `core/studio-dto.ts`, and keep logic (layout, clash check, totals) in plain, tested functions.
- Explain non-obvious code in a short comment. Do not add npm packages without asking
  (`@angular/cdk` was approved for drag and drop).
- Read with `httpResource`; write (POST/DELETE) with `HttpClient` in a service, then `reload()` or
  update the resource locally.
- Never put a secret (JWT secret, passwords) in the code or `environment.ts`: the bundle is public (Lecture 12). The login token stays in memory only.
