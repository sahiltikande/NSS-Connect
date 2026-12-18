# NSS Connect

Volunteer management for National Service Scheme (NSS) units: events, sign-ups with waitlists, attendance check-in/out, service hours and points, verifiable PDF certificates, and optional AI event reports.

- **Backend:** Spring Boot 3.3 (Java 21), Spring Security with JWT, JPA, H2 (dev) or MySQL 8 (prod), OpenPDF, Spring AI
- **Frontend:** React 18 + Vite

## Quick start (local development)

Requirements: Java 21, Maven 3.9+, Node.js 18+.

```bash
npm install          # installs the 'concurrently' helper
npm run setup        # installs frontend dependencies
npm run dev          # starts the API on :8080 and the UI on :5173
```

Open http://localhost:5173. The dev profile uses an in-memory H2 database (reset on every restart) and creates demo accounts:

| Email | Role | Password |
|---|---|---|
| admin@nss.local | Super admin | `Password@123` |
| officer@nss.local | Program officer | `Password@123` |
| head@nss.local | Student head | `Password@123` |
| volunteer@nss.local | Volunteer | `Password@123` |

The sign-in page has a separate entry for each role: **Volunteer**, **Student Head**, **Program Officer** and **Admin**. An account can only sign in through its own portal. If someone picks the wrong one, the page says which portal to use and offers a one-click switch. In dev mode each sign-in form also has a "Fill in" button for its demo account.

You can also run the two parts separately: `cd backend && mvn spring-boot:run`, then `cd frontend && npm run dev`.

API docs (Swagger UI): http://localhost:8080/swagger-ui.html. Click **Authorize** and paste the `token` from `/api/v1/auth/login`.

## Roles

| Role | Can do |
|---|---|
| Volunteer | Sign up, register for or cancel events, check themselves in/out, download their certificates |
| Student head | View event registrations, check volunteers in/out |
| Program officer | Everything above, plus create/edit events, change event status, approve/reject registrations, issue certificates, AI reports |
| Super admin | Everything, plus create staff accounts, change roles, reset passwords and activate/deactivate accounts |

Public sign-up always creates a **Volunteer**. Staff accounts are created by a super admin on the Users page ("Add staff account"), and the admin shares the temporary password with that person. Anyone can change their own password on the **My profile** page. A user who forgets their password asks an admin to reset it. Admins use the "Reset password" button, which shows a new temporary password once.

## How the main flow works

1. An officer creates an event and publishes it.
2. Volunteers register. They are approved while seats remain, then waitlisted. When an approved volunteer cancels or is rejected, the first waitlisted volunteer is promoted automatically.
3. At the event, the first scan checks the volunteer in (LATE if more than 15 minutes after the start) and the second checks them out. Hours are the time spent, capped at the event's allocated hours, plus the event's points.
4. The officer issues a certificate (only after check-out). Anyone can verify it on the Certificates page using its ID.

## Configuration

Settings are read from environment variables. When run with Maven, the backend also loads a `.env` file from the project root, `backend/`, or `backend/src/main/`. See [.env.example](.env.example).

| Variable | Needed for | Notes |
|---|---|---|
| `JWT_SECRET` | prod | at least 32 characters; dev has a built-in default |
| `CERT_HASH_SALT` | prod | secret used to sign certificate hashes |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | prod | MySQL connection |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | first prod start | creates the first super admin (password 12+ characters) |
| `SPRING_AI_OPENAI_API_KEY` | optional | enables AI event reports; without it they return 503 |
| `CORS_ALLOWED_ORIGINS` | optional | browser origins allowed to call the API directly |
| `SPRING_PROFILES_ACTIVE` | | `dev` (default) or `prod` |

## Live demo (GitHub Pages + Render)

- **Website:** https://sahiltikande.github.io/NSS-Connect/ (GitHub Pages, `gh-pages` branch)
- **API:** https://nss-connect-api.onrender.com (Render free tier, defined in `render.yaml`)

The demo API runs the `dev` profile: an in-memory database with the demo accounts above. Data resets whenever the server restarts. The free server sleeps after 15 minutes without traffic, so the first sign-in after a pause takes up to a minute.

- **Redeploy the website:** run `bash scripts/deploy-pages.sh`. To use a different API address, pass it as the first argument.
- **Redeploy the API:** Render rebuilds automatically on every push to `main`.

## Production with Docker

```bash
cp .env.example .env     # fill in real values
docker compose up --build
```

UI: http://localhost:3000 (nginx forwards `/api` and `/files` to the backend). Tables are created automatically from `backend/src/main/resources/schema.sql`. Remove `ADMIN_PASSWORD` from `.env` after the first admin has logged in. `scripts/backup.sh` dumps the database.

## API overview (`/api/v1`)

| Method & path | Who |
|---|---|
| `POST /auth/register`, `POST /auth/login` | public |
| `GET /auth/me`, `POST /auth/change-password`, `PUT /auth/me/profile` | logged in |
| `GET /departments` | public |
| `GET /events`, `GET /events/{id}` | logged in |
| `POST /events`, `PUT /events/{id}`, `PATCH /events/{id}/status` | officer |
| `POST /events/{id}/registrations`, `DELETE /events/{id}/registrations/me` | volunteer |
| `GET /events/{id}/registrations` | staff |
| `GET /registrations/me` | logged in |
| `PATCH /registrations/{id}` (`{"status":"APPROVED"\|"REJECTED"}`) | officer |
| `POST /attendance/scan?eventId=&studentUserId=` | staff, or a volunteer for themselves |
| `POST /certificates?studentId=&eventId=` | officer |
| `GET /certificates/me` | logged in |
| `GET /certificates/verify/{id}` | public |
| `GET /analytics/ai/event-report/{eventId}` | officer |
| `GET /users`, `PATCH /users/{id}/role`, `PATCH /users/{id}/active?value=` | admin |
| `POST /users` (create a staff account), `POST /users/{id}/reset-password` | admin |

`POST /auth/login` accepts an optional `portal` (`VOLUNTEER`, `STUDENT_HEAD`, `PROGRAM_OFFICER`, `ADMIN`). If the account belongs to a different portal, the API answers 403 with `errorCode` `WRONG_PORTAL:<PORTAL>`.

Errors are returned as JSON: `{ "timestamp", "message", "details", "errorCode" }`.

## Project layout

```
backend/    Spring Boot API (all code under com.nssconnect.core)
frontend/   React UI (src/pages, src/services/api.js, src/context/AuthContext.jsx)
database/   MySQL schema and optional seed data for manual setup
scripts/    build, deploy and backup helpers
```
