# Implementation Notes

Decision log for the Skillio Learner Progress Card assessment.

## Purpose

Record important technical decisions, trade-offs, limitations, and mistakes caught during AI-assisted development. Prefer short, dated entries that explain **why** a choice was made, not only what changed.

Useful entries include:

- Schema or API design choices and alternatives considered
- Progress calculation rules and edge cases
- Frontend/UX trade-offs made under the time limit
- Incorrect AI-generated code and how it was detected and fixed
- Deviations from the provisional architecture

## Log

### 2026-12-03 — Project initialization

- **Stack locked to AGENTS.md recommendations** even though the PDF allows any backend language/database: FastAPI + SQLite + Vitest keeps the assessment focused and matches the project rules.
- **Requirements source:** Extracted from `/Users/maddy/Downloads/Skillio Take-Home Task Learner Progress Card.pdf`. The reviewer GitHub username in the PDF appears as a placeholder (`[GitHub username]`); confirm the actual account before private-repo sharing.
- **Backend layout:** Flat `backend/app/` package (not a `src/` installable package) so `uv run uvicorn app.main:app` stays simple for reviewers.
- **Dependency manager:** `uv` for backend install/lock/run; pip+venv instructions kept in README as a fallback.
- **Frontend styling:** Tailwind CSS v4 via `@tailwindcss/vite`. Assessment colour tokens are defined as CSS custom properties and exposed through `@theme inline` so components can use utilities like `bg-bg` / `text-muted` without hard-coded hex values. Theme *toggle UI* is not built yet; tokens and a `.dark` class are prepared.
- **Scaffold-only scope:** Only a `/health` endpoint and a placeholder frontend page exist. No schema, seed data, progress calculation, or progress card UI.
- **AI / tooling note:** Initial `uv init` created a `src/skillio_backend` package layout that was removed in favour of the flatter FastAPI-style `app/` layout above.

### 2026-12-03 — Database schema and seed data

- **ORM:** SQLAlchemy 2.x declarative models; no migration framework (Alembic) for this small assessment — `Base.metadata.create_all` keeps init repeatable.
- **Enrollment-centric completions:** `lesson_completions` reference `enrollment_id` (not `learner_id` directly) so progress is scoped to a learner's enrollment in a program and multi-program enrollments stay possible.
- **Cross-program safety:** SQLite cannot express “lesson.module.program_id == enrollment.program_id” as a simple FK. Enforcement lives in `app.services.completions.record_lesson_completion`, used by the seed path and covered by tests.
- **Idempotent seed:** Natural keys (`Program.name`, `Learner.email`, module/lesson titles within parents, unique enrollment/completion pairs) so re-running `scripts/seed.py` does not duplicate rows.
- **DB location:** Development SQLite file at `backend/data/skillio.db` (gitignored). Tests use a per-test temporary file via Pytest `tmp_path`.

### 2026-12-03 — Expanded seed data

- Replaced earlier non-tech programs with **7 tech programs** and **10 learners**.
- Primary program for the progress card is **Full-Stack Web Development**.
- Seed now **clears all rows** (FK-safe delete order) before inserting, so removed programs/learners never linger in `skillio.db`.

### 2026-12-03 — Learner progress API

- Added `GET /api/learners` and `GET /api/learners/{id}/progress` with backend-only calculations.
- Multi-program learners: progress is scoped to the **earliest enrollment** (`enrolled_at`, then `id`) so the card still shows a single program without a `program_id` query param.
- A module counts as completed only when every lesson in that module is completed; weekly activity buckets by ISO week Monday.
- CORS allows local Vite origins (`localhost` / `127.0.0.1:5173`) for the upcoming frontend milestone.

### 2026-12-03 — Learner progress UI

- The progress card needs each module’s title and lesson counts. The API previously returned only module totals, so `modules[]` was added to the progress response. Counts and percents are still calculated in `services/progress.py`.
- Vite proxies `/api` to `http://127.0.0.1:8000` during `npm run dev`.
- Sidebar / Settings / Programs chrome was removed; the page is a single progress view with a searchable learner combobox, shimmer loading skeletons, and pointer cursors on interactive controls.
- AI mistake caught in review: a screen-reader label repeated “Last activity” next to the visible label. Removed the duplicate. Component tests also needed explicit Testing Library cleanup, otherwise later tests saw leftover learners.

### 2026-12-03 — Code cleanup

- Removed unused `get_session` helper; DB access goes through `deps.get_db`.
- Progress service no longer mutates ORM relationship collections when counting lessons.
- API tests use shared helpers and avoid brittle hardcoded IDs; duplicate health coverage removed.
