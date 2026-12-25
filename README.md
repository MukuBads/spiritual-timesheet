# Spiritual Timesheet (Bhakti Vriksha Sadhana Tracker)

A full-stack, mobile-first web application for small study groups to track daily spiritual practice (sadhana). Members log daily activities and monitor streaks, group leaders review weekly summaries and leaderboards, and admins manage users, groups, and database-driven scoring rules.

## Tech Stack
* **Backend:** Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, Flyway, Maven
* **Frontend:** React 19, TypeScript, Vite
* **Database:** PostgreSQL (Supabase — transaction pooler `:6543` for runtime, session pooler `:5432` for Flyway)
* **Deployment & CI:** Multi-stage `Dockerfile.vercel` (single-origin container), GitHub Actions (Testcontainers PostgreSQL)

## Key Features
* **Member:** Register/login, log or edit daily entries, view paginated history, streaks, and 7-day / 30-day totals.
* **Group Leader:** Group-scoped entries, SQL CTE/window-function weekly summaries (`LAG`, running totals) and `RANK()` leaderboards, missing-member checks, and CSV export.
* **Admin:** Manage users, groups, leader assignments, and dynamic activity scoring rules (`PER_UNIT`, `BOOLEAN`, `TIME_BEFORE`, `TIERED`).
* **Security:** Stateless JWT in `HttpOnly; Secure; SameSite=Lax` cookie, BCrypt password hashing, CSRF protection (`XSRF-TOKEN`), DB-backed login rate limiting, and PostgreSQL Row Level Security (RLS) with no public policies.

## Local Development

### Prerequisites
* Docker Desktop
* Java 21+, Maven 3.9+, Node 20+

### Run Tests (Unit + Testcontainers PostgreSQL)
```bash
cd backend
mvn verify
```

### Run Locally with Docker
```bash
# Start local PostgreSQL
docker run --name pg-local -e POSTGRES_PASSWORD=localpass -p 5432:5432 -d postgres:16-alpine

# Build and run the single-origin container
docker build -f Dockerfile.vercel -t spiritual-timesheet:local .
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e SPRING_PROFILES_ACTIVE=local \
  -e DB_URL="jdbc:postgresql://host.docker.internal:5432/postgres?prepareThreshold=0" \
  -e FLYWAY_URL="jdbc:postgresql://host.docker.internal:5432/postgres" \
  -e DB_USER="postgres" \
  -e DB_PASSWORD="localpass" \
  -e JWT_SECRET="$(openssl rand -hex 32)" \
  spiritual-timesheet:local
```

Open `http://localhost:8080` (OpenAPI docs at `http://localhost:8080/swagger-ui.html`).

## Environment Variables
See `.env.example` for all required variables (`DB_URL`, `FLYWAY_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `COOKIE_SECURE`, `SPRING_PROFILES_ACTIVE`).

## Deployment (Supabase + Vercel)
1. Provision PostgreSQL on Supabase and copy the **Transaction Pooler (`:6543`)** URL for `DB_URL` (with `prepareThreshold=0`) and **Session Pooler (`:5432`)** URL for `FLYWAY_URL`.
2. Import this repository into Vercel (auto-detects `Dockerfile.vercel`), configure the environment variables, and deploy.
