# Fitness Class Schedule API

## Project Description

The Fitness Class Schedule API is a Spring Boot REST API used for managing fitness classes, instructors and rooms. The system allows administrators to register rooms and instructors, create fitness classes, schedule classes into weekly time slots, retrieve schedules, generate room usage reports, and soft delete scheduled classes. The API enforces scheduling rules to prevent conflicting room bookings.

---

# Running the Project Locally

Run the application using:

```bash
./mvnw spring-boot:run
```

---

# Login and roles

Reading data (GET requests) is public. Changing data (POST, PUT, DELETE) needs a login token from
a **manager** account; an **instructor** account can only read (403).

Log in to get a token:

```bash
curl -X POST http://localhost:8080/auth/login \
-H "Content-Type: application/json" \
-d '{"username":"manager","password":"manager123"}'
```

The answer has `token`, `username`, `role` and `instructorId` (only for instructors). Send the token with
every change:

```text
Authorization: Bearer <token>
```

Demo accounts (created on an empty database): `manager` / `manager123`, and `instructor` /
`instructor123` (the instructor Ana Petrovska). In production the passwords are set with
`MANAGER_PASSWORD` and `INSTRUCTOR_PASSWORD`, and the tokens are signed with `JWT_SECRET`.
A token is valid for 8 hours.

---

# Configuration

Locally nothing needs to be set: the API uses an in-memory H2 database and creates a demo studio
week (4 rooms, 4 instructors, 14 scheduled classes) on startup. In production these environment
variables are used:

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `8080` | port to listen on (set by Render) |
| `DB_URL` | H2 in memory | e.g. `jdbc:postgresql://<host>/<db>?sslmode=require` (Neon) |
| `DB_USERNAME`, `DB_PASSWORD` | `sa`, `password` | database login |
| `JWT_SECRET` | a development value | secret for signing login tokens, at least 32 characters |
| `MANAGER_PASSWORD` | `manager123` | password of the demo `manager` account |
| `INSTRUCTOR_PASSWORD` | `instructor123` | password of the demo `instructor` account |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | the frontend's address(es), comma separated |
| `SEED_DEMO_DATA` | `true` | create the demo week and the demo accounts on an empty database |

The `Dockerfile` builds and runs the API in a container (used for the deployment on Render).

---

# Business Invariant

Two fitness classes cannot be scheduled in the same room at the same day and start time.

---

# Example CURL Commands

## 1. Create Room

```bash
curl -X POST http://localhost:8080/rooms \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <token>" \
-d '{"name":"Room A"}'
```

---

## 2. Create Instructor

```bash
curl -X POST http://localhost:8080/instructors \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <token>" \
-d '{"name":"John Smith"}'
```

---

## 3. Create Fitness Class

```bash
curl -X POST http://localhost:8080/classes \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <token>" \
-d '{"name":"Yoga"}'
```

---

## 4. Schedule Fitness Class

```bash
curl -X POST http://localhost:8080/classes/1/schedule \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <token>" \
-d '{
  "dayOfWeek":"MONDAY",
  "startTime":"18:00:00",
  "durationMinutes":60,
  "room":{"roomId":1},
  "instructor":{"instructorId":1}
}'
```

---

## 5. Soft Delete Scheduled Class

```bash
curl -X DELETE http://localhost:8080/schedule/1 \
-H "Authorization: Bearer <token>"
```

---

## 6. Reporting Endpoint — Busiest Rooms

```bash
curl -X GET http://localhost:8080/reports/busiest-rooms
```


