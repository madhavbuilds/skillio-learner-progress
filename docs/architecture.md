# Architecture (Provisional)

This document describes the **planned** structure for the Skillio Learner Progress Card. Nothing below should be read as already implemented unless the implementation plan and README say otherwise.

## Overview

```text
┌─────────────────┐       HTTP/JSON        ┌─────────────────┐
│    Frontend     │ ─────────────────────▶ │     Backend     │
│ React + Vite    │ ◀───────────────────── │    FastAPI      │
│ TypeScript      │                        │                 │
│ Tailwind CSS    │                        │        ▼        │
└─────────────────┘                        │     SQLite      │
                                           └─────────────────┘
```

The frontend is a React single-page app. The backend is a FastAPI service that owns data access and progress calculations. SQLite stores fictional learners, program structure, and completion events.

## Repository layout (planned)

```text
/
├── frontend/          # React + TypeScript + Vite + Tailwind
├── backend/           # FastAPI + SQLite + Pytest
├── docs/              # Requirements, plan, architecture, notes, testing
├── AGENTS.md          # Project rules for AI-assisted development
└── README.md          # Setup and run instructions
```

## Frontend

- **Tooling:** Vite, React, TypeScript, Tailwind CSS v4, Vitest, React Testing Library
- **Current state:** Scaffold only — placeholder page, design tokens wired in `src/index.css`, Vitest configured
- **Responsibility (planned):** Present the learner progress card, learner switching, and UI states (loading, empty, error)
- **Styling:** Assessment design tokens as CSS custom properties, mapped into Tailwind via `@theme inline`; `.dark` class prepared (theme toggle UI not built yet)
- **Data (planned):** Fetch from the backend API; do not calculate progress in the browser
- **Structure:**
  - `src/main.tsx` — app entry (exists)
  - `src/App.tsx` — placeholder shell (exists; progress card not built)
  - `src/components/` — planned for progress card UI
  - `src/api/` — planned typed API client helpers
  - `src/types/` — planned shared TypeScript types for API responses

## Backend

- **Tooling:** Python 3.12, FastAPI, Pytest; SQLite planned
- **Current state:** Scaffold only — FastAPI app with `GET /health`
- **Responsibility (planned):** Persist and serve learner/program data; compute progress metrics; return clear HTTP errors
- **Structure:**
  - `app/main.py` — FastAPI application entry (exists; health only)
  - `app/db.py` — planned database connection helpers
  - `app/models.py` / schema definitions — planned
  - `app/schemas.py` — planned response models
  - `app/routers/` — planned HTTP endpoints
  - `app/services/` — planned progress calculation logic
  - `scripts/seed.py` — planned create/seed script
  - `tests/` — health smoke test exists; feature tests planned

### API surface

Implemented now:

- `GET /health` — returns `{"status": "ok"}`

Planned (not implemented yet):

- List learners (enough for the admin switcher)
- Get one learner's progress (name, program, overall percentage, modules completed/total, weekly lesson completions, last activity)

Progress fields will be derived on the backend from completed lessons and program structure.

## Database (planned)

SQLite file stored under the backend project (exact path TBD). Planned entities:

- **Learner** — identity shown on the card
- **Program** — learning program the learners are enrolled in
- **Module** — ordered grouping within a program
- **Lesson** — content units within a module (exercises may be modelled later if needed)
- **LessonCompletion** — learner + lesson + completion date

Relationships and constraints will enforce referential integrity. Seed data will include at least five learners at different stages.

## Frontend ↔ backend communication

- The frontend will call the backend over HTTP using JSON.
- During local development, the Vite app and FastAPI app will run as separate processes (typically different ports).
- CORS will be configured on the backend to allow the local frontend origin, or the frontend Vite proxy will forward `/api` requests to the backend. The exact approach will be chosen during implementation and recorded in `implementation-notes.md`.
- Progress is calculated only on the backend; the frontend renders the returned values.

## Out of scope for the planned architecture

Unless requirements change, the project deliberately avoids:

- Authentication / authorization
- Docker-based deployment (unless later needed for reviewer convenience)
- Extra frameworks beyond the agreed stack
- Production hosting concerns beyond local run instructions
