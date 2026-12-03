# Architecture

This document describes the Skillio Learner Progress Card architecture. Sections marked **planned** are not implemented yet.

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

## Repository layout

```text
/
├── frontend/          # React + TypeScript + Vite + Tailwind
├── backend/           # FastAPI + SQLite + Pytest
│   ├── app/           # Application package (models, db, seed, services)
│   ├── scripts/       # init_db.py, seed.py
│   ├── data/          # Local SQLite file (gitignored)
│   └── tests/
├── docs/              # Requirements, plan, architecture, notes, testing
├── AGENTS.md          # Project rules for AI-assisted development
└── README.md          # Setup and run instructions
```

## Frontend

- **Tooling:** Vite, React, TypeScript, Tailwind CSS v4, Vitest, React Testing Library
- **Current state:** Learner progress admin view. Fetches `/api/learners` and `/api/learners/{id}/progress` through the Vite dev proxy. Theme toggle sets the `dark` class so the PDF tokens switch.
- **Responsibility:** Present the learner progress card, searchable learner switching, chart, and loading / empty / error states
- **Layout:** Full-viewport split screen on desktop (learner summary card, 12 px radius, on the left, chart and modules on the right, no page scroll at `lg`+). The panes stack on smaller screens.
- **Styling:** Assessment design tokens as CSS custom properties, mapped into Tailwind via `@theme inline`. The theme toggle adds or removes `dark` on the document element.
- **Data:** Fetched from the backend. Overall percent, module completion, and weekly counts are not recalculated in the browser.
- **Structure:**
  - `src/main.tsx` — app entry
  - `src/App.tsx` — page layout and loading / empty / error states
  - `src/api.ts` / `src/types.ts` — API client and response types
  - `src/hooks/useLearners.ts` — learner list and selected learner's progress
  - `src/hooks/useTheme.ts` — light/dark theme with `localStorage` persistence and a short colour fade on switch
  - `src/hooks/useCountUp.ts` — eased count-up for the headline percentage (respects reduced motion)
  - `src/components/AppHeader.tsx` — brand, learner search, employee dropdown, previous/next stepper, theme toggle
  - `src/components/` — progress summary, segmented progress bar, weekly chart, module list, status badge, shared learner option/avatar, icons, loading skeleton
- **Fonts:** Instrument Serif, Geist, and Geist Mono, self-hosted via `@fontsource` packages

## Backend

- **Tooling:** Python 3.12, FastAPI, SQLAlchemy, SQLite, Pytest
- **Current state:** Database schema, seed, and learner progress API implemented
- **Responsibility:** Serve learner/program data; compute progress metrics; return clear HTTP errors
- **Structure:**
  - `app/main.py` — FastAPI entry (`/health` + `/api` routers)
  - `app/db.py` — SQLite engine, FK pragma, `init_db`
  - `app/deps.py` — request-scoped DB session dependency
  - `app/models.py` — SQLAlchemy models
  - `app/schemas.py` — Pydantic API response models
  - `app/routers/learners.py` — learner list and progress endpoints
  - `app/seed.py` — deterministic seed logic
  - `app/services/completions.py` — completion validation
  - `app/services/progress.py` — progress calculations
  - `scripts/init_db.py` / `scripts/seed.py` — local CLI entry points
  - `tests/` — health, database/seed, and API tests

### API surface

Implemented now:

- `GET /health` — returns `{"status": "ok"}`
- `GET /api/learners` — `[{ "id", "name" }, ...]` sorted by name
- `GET /api/learners/{learner_id}/progress` — learner, program, lesson/module totals, per-module progress, weekly activity, last activity; `404` if learner missing

**Weekly activity:** one entry per ISO week (Monday start) from the first to the last completion, including weeks with zero lessons.

**Multi-enrollment rule:** progress uses the learner’s earliest enrollment by `enrolled_at` (then `id`). Progress percent, module completion, weekly buckets, and last activity are computed only for that enrollment’s program.

## Database

- **Engine:** SQLite at `backend/data/skillio.db` (gitignored)
- **ORM:** SQLAlchemy 2.x
- **Foreign keys:** Enabled via `PRAGMA foreign_keys=ON` on connect
- **Init:** `Base.metadata.create_all` (no migration framework)

### Schema

| Table | Purpose | Key constraints |
| --- | --- | --- |
| `programs` | Learning program | `id` PK; `name` required; `description` optional |
| `learners` | People shown on the card | `id` PK; `name` required; `email` required + unique |
| `modules` | Ordered groups in a program | FK → `programs`; `position` for order |
| `lessons` | Ordered units in a module | FK → `modules`; `position` for order |
| `enrollments` | Learner enrolled in a program | FK → `learners`, `programs`; unique `(learner_id, program_id)` |
| `lesson_completions` | Completed lesson for an enrollment | FK → `enrollments`, `lessons`; unique `(enrollment_id, lesson_id)` |

### Relationships

```text
Program 1──* Module 1──* Lesson
Learner 1──* Enrollment *──1 Program
Enrollment 1──* LessonCompletion *──1 Lesson
```

A completion is valid only when the lesson's module belongs to the same program as the enrollment. That rule is enforced in `record_lesson_completion` (not expressible as a plain SQLite FK).

### Seed data

Seven fictional **tech** programs (primary card focus: **Full-Stack Web Development**), plus related modules/lessons. Ten learners with deterministic enrollments and mixed completion patterns (not started, partial, substantial, complete, varied/skip, multi-program). Seed clears existing rows before inserting so re-runs stay clean.

## Frontend ↔ backend communication

- The frontend calls the backend over HTTP using JSON, with relative URLs (`/api/learners`, `/api/learners/{id}/progress`) in `src/api.ts`.
- The Vite app (port 5173) and FastAPI app (port 8000) run as separate processes. Vite proxies `/api` to the backend (`server.proxy` in `vite.config.ts`, which `vite preview` reuses), so the browser only ever talks to one origin and the backend needs no CORS setup.
- Progress is calculated only on the backend; the frontend renders the returned values. The only thing the frontend derives is the status badge label (not started / in progress / completed), from the backend's lesson counts.

## Out of scope for the planned architecture

Unless requirements change, the project deliberately avoids:

- Authentication / authorization
- Docker-based deployment (unless later needed for reviewer convenience)
- Extra frameworks beyond the agreed stack
- Production hosting concerns beyond local run instructions
