# Development log

## 2026-12-13: checkpoint skeleton

**Plan.** The checkpoint asks for a working skeleton: routing, 2–3 real screens and real data
flowing, plus the repo link and a deployed URL. Claude Code helped me with the code and testing.

**Backend first.**
- I had Claude Code test every API endpoint with curl. All 9 worked, but it found bugs I had not
  noticed: sending `fitnessClassId` in `POST /classes` overwrote an existing class, a deleted class
  still blocked its time slot, negative durations were accepted, a class could not be moved to its
  own slot, and many bad requests returned 500 instead of 400/404. Fixed in one commit.
- The API needed every request to carry an API key. A key inside a browser app is public anyway,
  so reading (GET) is now open and only changes still need the key. Added CORS for the frontend's
  address, PostgreSQL settings from environment variables, demo data and a Dockerfile for Render.

**Frontend.**
- Started with Angular CLI 22, so the first commit is the untouched scaffold.
- Built it in layers, each its own commit: models and API mapping, then the shell and overview,
  then the schedule.
- Decisions:
  - All reads go through `httpResource` in one `StudioStore`, shared by both pages.
  - The schedule filters live in the URL (`?room=3`), so a filtered view can be bookmarked or shared.
  - The overlap layout of the calendar is a plain function (`layoutDay`) with its own tests. The
    professor asked for this kind of logic to be testable without Angular.
  - The API's JSON is turned into my own types in one file (`studio-dto.ts`). If the API changes,
    only that file changes.

**What went wrong.**
- `ng new` said the folder was already under version control, because my Desktop folder is itself
  a git repo. Claude Code ran `git init` inside the project folder so the project has its own history.
- On the screenshots, 30-minute classes in the calendar cut their text in half. The blocks were
  too short for two lines. Claude Code made the hour rows taller, and short classes now show only
  their name (the time is in the details panel and the screen-reader label).
- The overview's two panels had different widths, because a long table pushed its column wider.
  Fixed with `minmax(0, 1fr)`.
- Before pushing, I had everything checked again from a fresh copy of the repository: the
  production build against the API running in Docker with a real PostgreSQL, like on Render.
  The data, filters, deep links, mobile layout and empty states were fine, but it found two problems:
  - The H2 database console (`/h2-console`) was reachable on the server. It is only meant for
    local development, so the Docker image now turns it off.
  - With the API offline and back again, "Try again" only reloaded the timetable: rooms and
    instructors stayed at 0 and the schedule filters stayed empty, with no message. Now one
    "Try again" reloads all the data, and a number that could not be loaded shows "–", not 0.

**Repository.** The API and the frontend were first separate repositories. For the submission I
wanted one link with everything, so both were joined into this repository with `git subtree`
(`api/` and `frontend/`), which keeps the commit history of both.

**Next.** Deploy (Neon, Render, Netlify). After the checkpoint: login with roles, then
drag-and-drop with a clash check, rollback and a keyboard alternative.
