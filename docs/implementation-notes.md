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
