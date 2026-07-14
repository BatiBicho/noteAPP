# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A notes-taking app with a FastAPI backend and a React (Vite) frontend, split into `backend/` and `frontend/` directories, orchestrated together via Docker Compose. The domain is simple: `User` accounts own `Note`s (title + content), with JWT-based auth gating all note access.

## Commands

### Backend (from `backend/`)

```bash
# Install deps (venv already present at backend/venv or backend/.venv)
pip install -r requirements.txt

# Run dev server (requires Postgres reachable per .env)
uvicorn app.main:app --reload

# Run all tests
pytest

# Run a single test
pytest app/tests/test_main.py::test_read_root

# Lint (CI runs this against app/)
ruff check app

# Migrations
alembic upgrade head                     # apply migrations
alembic revision --autogenerate -m "msg" # create a new migration
```

### Frontend (from `frontend/`)

```bash
npm install
npm run dev       # Vite dev server, default http://localhost:5173
npm run build
npm run lint       # ESLint
```

### Full stack via Docker

```bash
docker-compose up --build   # dev: Postgres + backend (uvicorn --reload) + frontend (vite dev, hot-reloaded via bind mounts)
```

`docker-compose.prod.yml` + `nginx/production.conf` define the production topology (nginx fronting a built frontend and the backend). `backend/Dockerfile.prod`/`frontend/Dockerfile.prod`-style builds are used there instead of the dev Dockerfiles.

There is no root-level `.env` committed; copy `.env.example` to `.env` before running Docker Compose or the backend directly. Required vars: `POSTGRES_*`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `BACKEND_CORS_ORIGINS`.

## Architecture

### Backend — layered FastAPI app (`backend/app/`)

Standard four-layer split, each layer only talks to the one below it:

- `api/v1/endpoints/*.py` — route handlers (auth, users, notes). Thin: validate via Pydantic schema, call CRUD, return.
- `crud/*.py` — all database queries live here (`crud_user.py`, `crud_note.py`). Endpoints never touch `db.query` directly.
- `models/*.py` — SQLAlchemy ORM models (`User`, `Note`). `Note.owner_id` cascades on delete.
- `schemas/*.py` — Pydantic request/response shapes, separate from ORM models (`UserCreate`/`User`, `NoteCreate`/`NoteUpdate`/`Note`, `Token`/`TokenPayload`).

Cross-cutting:
- `core/config.py` — `Settings` (pydantic-settings) loads `.env`, searching `.`, `..`, `../..`, `../../..` for it (so it works whether run from `backend/` or repo root, e.g. in Docker vs local). Builds `SQLALCHEMY_DATABASE_URI` from discrete `POSTGRES_*` vars.
- `core/database.py` — SQLAlchemy `engine`/`SessionLocal`/`Base`; `get_db()` is the FastAPI dependency used everywhere for a request-scoped session.
- `core/security.py` — password hashing (bcrypt via passlib) and JWT creation.
- `api/deps.py` — `get_current_user` dependency: decodes the bearer JWT, loads the user via `crud_user.get_user_by_id`, rejects missing/inactive users. Every protected endpoint depends on this.
- `api/v1/api.py` — mounts endpoint routers under `/auth`, `/users`, `/notes`; `main.py` mounts `api_router` under `settings.API_V1_STR` (`/api/v1`).

Auth flow: `POST /api/v1/auth/login` is OAuth2-password-form based (`username`=email) and returns a JWT `access_token` with `sub`=user id. All note/user-me endpoints require `Authorization: Bearer <token>` and are scoped to `current_user.id` — notes are always filtered by `owner_id` in CRUD, never trust a note id alone.

Migrations: Alembic is configured in `backend/alembic/`, `env.py` builds its URL from the same `Settings` object (not a static `sqlalchemy.url`), and imports all models so autogenerate can diff against `Base.metadata`.

### Frontend — feature-folder React app (`frontend/src/`)

- `features/<domain>/` — each domain (`auth`, `notes`) owns its service (thin axios wrapper per REST resource, e.g. `authService.js`, `noteService.js`) and its `components/`.
- `services/api.js` — single shared axios instance; request interceptor attaches `Authorization: Bearer <token>` from `localStorage` automatically. All feature services import this instead of using axios directly.
- `features/auth/authContext.jsx` — `AuthProvider`/`useAuth()` own the session: token lifecycle in `localStorage`, `login`/`register`/`logout`, and an on-mount check that resolves the current user from a stored token (clearing it if invalid).
- `App.jsx` — routing (`react-router-dom`) with `PrivateRoute`/`PublicRoute` wrappers driven by `useAuth()`; unauthenticated users are redirected to `/login`, authenticated users away from `/login`/`/register`.
- Styling is Tailwind v4 via `@tailwindcss/vite` (no separate Tailwind config file — configured through the Vite plugin).
- `VITE_API_URL` env var sets the backend base URL (defaults to same-origin if unset); note the frontend service calls hardcode the `/api/v1/...` path prefix on top of that base URL.

## CI (`.github/workflows/ci.yml`)

Two independent jobs on push/PR to `main`/`master`/`dev`:
- `backend-ci`: `ruff check backend/app`, then `pytest` from `backend/`.
- `frontend-ci`: `npm run lint`, then `npm run build`, from `frontend/`.

Keep changes passing both before considering work done.
