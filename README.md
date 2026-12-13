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
| `/schedule` | Weekly calendar with room and instructor filters (`?room=3&instructor=2`) and class details |
| anything else | Not found |

## Status at the checkpoint (December 14)

The checkpoint asks for a working skeleton: routing, 2–3 real screens and real data flowing.
Done: routing with lazy-loaded pages, the overview, the weekly schedule with class details and
filters, and the not-found page, all reading live data from the API.

Planned for the final submission: login with manager and instructor roles, and drag-and-drop
rescheduling (the two changes the professor asked for), plus the rooms and instructors pages,
booking a class and the classes catalogue from my proposal.

## Running it locally

You need Node 22 or newer and Java 17 or newer.

1. Start the API: in `api/`, run `./mvnw spring-boot:run`. It runs on http://localhost:8080 with an
   in-memory database and a demo studio week.
2. In `frontend/`: `npm install`, then `npm start`, and open http://localhost:4200.

`npm start` uses `frontend/src/environments/environment.development.ts` (API on localhost).
`npm run build` uses `frontend/src/environments/environment.ts` (API on Render).

## Tests

In `frontend/`, `npm test -- --watch=false` runs the unit tests (Vitest). They cover the time
helpers, the mapping of API data, error messages, the statistics, the calendar overlap layout, the
schedule page and the menu.

## Deployment

- Frontend: Netlify, settings in `netlify.toml` (it builds the `frontend/` folder).
  `frontend/public/_redirects` sends every path to `index.html`, so opening a deep link such as
  `/schedule?room=3` works.
- API: Render (Docker, root directory `api`), database: Neon (PostgreSQL). See
  [api/README.md](api/README.md) for its settings.

## AI usage

I used **Claude Code** (Anthropic's AI coding assistant) to help me with this checkpoint:

- **Code:** help with writing the Angular pages, components and styles, and with the changes
  to the API (bug fixes, CORS, PostgreSQL settings, demo data, Dockerfile).
- **Testing:** writing unit tests, testing the API endpoints, and checking the app in a browser
  and on screenshots.
- **Documentation:** drafting this README and `DEVLOG.md`.

The project instruction file for the assistant is [frontend/CLAUDE.md](frontend/CLAUDE.md).
