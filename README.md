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

| Route | Page | Who |
| --- | --- | --- |
| `/login` | Log in | everyone |
| `/` | Overview: totals, busiest rooms, today's classes, instructor hours | manager |
| `/schedule` | Weekly calendar with room and instructor filters (`?room=3&instructor=2`) and class details; the manager can move classes here | manager |
| `/instructors/:id` | One instructor's week: their classes on the calendar and as a list, and their weekly hours (linked from the overview and the class details) | manager: any week; instructor: only their own |
| anything else | Not found | everyone |

## Login and roles

Every page except `/login` needs a login. There are two roles:

- **Manager:** sees the overview and the schedule, and can move classes.
- **Instructor:** sees only their own week and their weekly hours (read-only). The menu shows just
  "My week"; opening another page sends them back to it.

Demo accounts (created by the API when it starts with an empty database):

| Username | Password | Role |
| --- | --- | --- |
| `manager` | `manager123` | manager |
| `instructor` | `instructor123` | instructor (Ana Petrovska) |

The API answers `POST /auth/login` with a JWT. The app keeps it in memory only, like the Lecture 12
security lab, so a reload logs you out. An interceptor adds `Authorization: Bearer <token>` to
requests to the API (never to other servers). If the API answers 401 to a request that had a token
(the login expired), the app logs out and goes to the login page. The route guards only keep the
menu and pages tidy: the real check is in the API, which refuses changes without a manager's token
(401 without a login, 403 for an instructor), and the page shows the API's message.

## Moving classes (manager)

On `/schedule`, the manager moves a class in one of two ways:

- **Drag and drop** (`@angular/cdk/drag-drop`): drag a class to another day or time. While dragging, a
  ghost shows where it would land, in steps of 15 minutes, and turns red with the reason if that place
  clashes: the room is already booked, or the instructor already teaches then.
- **Keyboard:** open a class and use the **Move to** form (day and start time), with the same live check.

A move shows at once and is then saved (`POST /classes/{id}/schedule`). If the server refuses, the class
goes back to where it was and the page says why. A class that is still being saved cannot be moved
again, so two quick moves can never leave it on an in-between slot. The clash check and the
move/rollback logic are plain functions in `frontend/src/app/schedule/reschedule.ts`, with unit tests.

## Status at the checkpoint (December 14)

The checkpoint asks for a working skeleton: routing, 2–3 real screens and real data flowing.
Done: routing with lazy-loaded pages, the overview, the weekly schedule with class details and
filters, and the not-found page, all reading live data from the API.

## Since the checkpoint

- `/instructors/:id`, a route with a parameter.
- Drag-and-drop rescheduling with a live clash check, optimistic saving with rollback, safe quick
  moves, and a keyboard "Move to" form (one of the two changes the professor asked for).
- Login with manager and instructor roles (the other change): JWT login in the API, a login page,
  route guards, a token interceptor, a menu for each role, and 401/403 handling. It replaced the
  earlier manager key.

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
quick repeated moves, a refused move), the schedule page with dragging and the Move to flow, the
instructor page, the menu for each role, and the login (wrong password, going back to the page you
wanted, an instructor kept to their own week, the token sent only to the API, logging out on a 401).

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
