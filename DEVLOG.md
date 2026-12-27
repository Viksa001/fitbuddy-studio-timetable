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
  a git repo. Claude ran `git init` inside the project folder so the project has its own history.
- On the screenshots, 30-minute classes in the calendar cut their text in half. The blocks were
  too short for two lines. Claude made the hour rows taller, and short classes now show only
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

## 2026-12-13: deployment

- Deployed the frontend on Netlify and the API on Render. Skipped Neon for now:
  the checkpoint app only reads data, and the API loads the same demo week on every start.
- The first live page showed "Some of the studio's data could not be loaded": I hadn't set
  `CORS_ALLOWED_ORIGINS` on Render yet, so the browser blocked the requests. The Netlify site was
  also private at first (only visible when logged in), so I made it public.

## 2026-12-23: route with a parameter, and drag-and-drop rescheduling

**Plan.** I started with the smaller missing requirement (a route with a parameter)
and then drag-and-drop rescheduling, one of the two changes from the proposal response. Login with
roles will be implemented in a future session. Claude Code helped me with parts of the code and the tests to ensure the implementation is correct.

- **`/instructors/:id`**: one instructor's week (calendar, list, weekly hours), linked from the
  overview and the class details. The id comes in as a component input (`withComponentInputBinding`)
  and `numberAttribute` turns it into a number; `/instructors/abc` shows "Instructor not found".
- **Drag and drop** each day column is a
  `cdkDropList`, each class a `cdkDrag`. The new day comes from the column it is dropped on, the new
  time from how far it was dragged, rounded to 15 minutes.
- **Live clash check**: while dragging, a ghost shows where the class would land and turns red with
  the reason (room already booked, or the instructor is already scheduled at that point). The check is a plain
  function (`findClash` in `reschedule.ts`) with its own tests, as tasked.
- **Saving:** the move shows at once and is then saved; if the server refuses, the class goes back
  and the page says why.
- **Keyboard alternative**: a "Move to" form (day and start time) in the class details, with the same
  live check.

**Decisions.**

- *Manager-only without a login yet:* the API only accepts changes with its key, and a key in the code
  would be public. So the manager types the key on the page; it is kept in memory only, and a reload
  locks editing again. The login with roles will replace this.
- *Quick repeated moves:* a class cannot be moved again until its save is answered. I chose this over
  queueing moves because it is simpler and a rollback then always goes back to the place the server
  confirmed. The professor's notes for other projects mention the bug where two quick moves that both
  fail leave the item in the middle slot; there is a test for exactly that case.
- *Rollback is the same function as a move* (`applyMove` with the remembered place), so undoing one
  class can never move a different one.

**What went wrong.**

- Claude's first test for the clash check was muddled (the test data had no possible clash), so
  it was rewritten with data where one exists.
- The first version of the drag status line only appeared while dragging, which would push the
  calendar down in the middle of a drag and throw off where the class lands. Now the line is always
  there while editing.
- To check that the tests catch real bugs, I removed the "wait while saving" rule and then the
  rollback on purpose: 3 and 4 tests failed, so the tests do their job.

**Next: login with manager and instructor roles**

## 2026-12-24: Login with roles
- The API has now a login functionality with two roles. In order to change the timetable a manager token is needed and an instructor is only allowed to read. 
- Reading stays public and the only thing that requires a login is performing changes to the table. In order to enhance security, passwords are stored as BCrypt hashes instead of plain text.

**What went wrong:**
- As the login functionality isn't fully implemented, I tested the login with curl and both commands returned a 401 because the generated token wasn't pasted correctly. In order to overcome this issue I saved it as a variable named $TOKEN.

**Where AI helped:**
- Claude code was used for assistance with writing parts of the API and I tested it with curl.  

**What's next:**
- Finish the login functionality by adding a login page in the app

## 2026-12-27: Login with roles: finishing up
- The login functionality has now been implemented fully and an instructor as well as a manager are able to log in and based on their role they are able to access specific functionalities
- Before logging in every page sends you to /login and after you log in you receive the page you asked for
- A manager sees overview and schedule and can even move classes by dragging and with this change the manager-key box has been removed.
- Login as instructor goes straight to the own scheduled week which is read onl. They can only view their own week and in case to try to view another instructor's schedule they get sent back to their own schedule. 
- In the top right it is shown who is logged in currently
- In case a wrong password is entered an error is displayed
- The manager can login by using the following credentials: manager / manager123
- An instructor can login with: instructor / instructor123
- In case you reload the page it automatically logs you out

**What went wrong and difficulties during the session:**
- After logging in, the test waited for the page to load its data, but no fake server answered, so it hung until the 5-second limit. I made the test reply with empty data.
- If JWT_SECRET isn't set on Render, the API falls back to the development secret written in the code hence anyone could then make their own manager token. 

**Where AI helped**
- The implementation was done in part using Claude. It also assisted with writing the tests and generating the JWT_Secret