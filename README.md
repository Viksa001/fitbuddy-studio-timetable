# FitBuddy Studio Timetable

An Angular app for a small fitness studio. It shows the weekly class timetable, using live data
from my Spring Boot API.

This repository holds both parts:

| Folder | What | Details |
| --- | --- | --- |
| [`frontend/`](frontend) | The Angular 22 app | this README |
| [`api/`](api) | The Spring Boot REST API (Java 17) | [api/README.md](api/README.md) |

Both folders keep their earlier git history: the API was built first as its own project, the
frontend was started for this course project, and the two were joined into this repository.

- **Deployed app:** https://fitbuddy-viksa001.netlify.app
- **Deployed API:** https://fitbuddy-api-vpl9.onrender.com (free Render plan: the first request after a
  quiet period can take up to a minute while the server wakes up)

## Pages

| Route | Page |
| --- | --- |
| `/` | Overview: totals, busiest rooms, today's classes, instructor hours |
| `/schedule` | Weekly calendar with room and instructor filters (`?room=3&instructor=2`) and class details; the manager can move classes here |
| `/instructors/:id` | One instructor's week: their classes on the calendar and as a list, and their weekly hours (linked from the overview and the class details) |
| anything else | Not found |

## Moving classes (manager)

On `/schedule`, the manager unlocks editing with the manager key, then moves a class in one of two ways:

- **Drag and drop** (`@angular/cdk/drag-drop`): drag a class to another day or time. While dragging, a
  ghost shows where it would land, in steps of 15 minutes, and turns red with the reason if that place
  clashes: the room is already booked, or the instructor already teaches then.
- **Keyboard:** open a class and use the **Move to** form (day and start time), with the same live check.

A move shows at once and is then saved (`POST /classes/{id}/schedule`). If the server refuses, the class
goes back to where it was and the page says why. A class that is still being saved cannot be moved
again, so two quick moves can never leave it on an in-between slot. The clash check and the
move/rollback logic are plain functions in `frontend/src/app/schedule/reschedule.ts`, with unit tests.

The manager key is the API's `API_KEY`. It is typed in on the page and kept in memory only (a reload
locks editing again); it is never in the code, because everything in the frontend bundle is public.
Until there is a login, this key is what makes moving classes manager-only.

## Status at the checkpoint (December 14)

The checkpoint asks for a working skeleton: routing, 2–3 real screens and real data flowing.
Done: routing with lazy-loaded pages, the overview, the weekly schedule with class details and
filters, and the not-found page, all reading live data from the API.

## Since the checkpoint

- `/instructors/:id`, a route with a parameter.
- Drag-and-drop rescheduling with a live clash check, optimistic saving with rollback, safe quick
  moves, a keyboard "Move to" form, and manager-only editing (one of the two changes the professor asked for).

Still planned: login with manager and instructor roles (the other change), which will replace the manager key.

## Running it locally

You need Node 22 or newer and Java 17 or newer.

1. Start the API: in `api/`, run `./mvnw spring-boot:run`. It runs on http://localhost:8080 with an
   in-memory database and a demo studio week.
2. In `frontend/`: `npm install`, then `npm start`, and open http://localhost:4200.

`npm start` uses `frontend/src/environments/environment.development.ts` (API on localhost).
`npm run build` uses `frontend/src/environments/environment.ts` (API on Render).

## Tests

In `frontend/`, `npm test -- --watch=false` runs the unit tests (Vitest). They cover the time
helpers, the mapping of API data (both directions), error messages, the statistics, the calendar
overlap layout, the clash check and rollback logic, saving a move (optimistic update, rollback,
quick repeated moves, a refused key), the schedule page with the unlock and Move to flows, the
instructor page and the menu.

## Deployment

- Frontend: Netlify, settings in `netlify.toml` (it builds the `frontend/` folder).
  `frontend/public/_redirects` sends every path to `index.html`, so opening a deep link such as
  `/schedule?room=3` works.
- API: Render (Docker, root directory `api`). See [api/README.md](api/README.md) for its settings.
  For now it uses the in-memory database, so moved classes go back to the demo week whenever the
  server restarts; a PostgreSQL database (Neon) can be connected with the `DB_URL`, `DB_USERNAME`
  and `DB_PASSWORD` settings, without code changes.

## AI usage

I used **Claude Code** (Anthropic's AI coding assistant) to help me with this project:

- **Code:** help with writing the Angular pages, components and styles, and with the changes
  to the API (bug fixes, CORS, PostgreSQL settings, demo data, Dockerfile). After the checkpoint:
  the instructor route, and the drag-and-drop rescheduling with the clash check and rollback.
- **Testing:** writing unit tests, testing the API endpoints, and checking the app in a browser
  and on screenshots.
- **Documentation:** drafting this README and `DEVLOG.md`.

The project instruction file for the assistant is [frontend/CLAUDE.md](frontend/CLAUDE.md).
