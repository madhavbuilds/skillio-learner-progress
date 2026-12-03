# Skillio Learner Progress Card

Take-home assessment: a small full-stack learner progress card for an admin to review how learners are progressing through a learning program.

This repository is at the **project setup** stage. Database schema, seed data, progress APIs, and the progress card UI are not implemented yet.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite (planned) |
| Frontend tests | Vitest, React Testing Library |
| Backend tests | Pytest |

## Project structure

```text
.
├── AGENTS.md              # Project rules for AI-assisted development
├── README.md
├── docs/                  # Requirements, plan, architecture, notes, testing
├── frontend/              # React + Vite app
└── backend/               # FastAPI app
```

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+
- [uv](https://docs.astral.sh/uv/) (recommended for backend dependencies)

## Frontend setup and run

```bash
cd frontend
npm install
npm run dev
```

The Vite app defaults to [http://127.0.0.1:5173](http://127.0.0.1:5173).

Useful scripts:

```bash
npm run test        # run Vitest once
npm run test:watch  # Vitest watch mode
npm run build       # production build
```

## Backend setup and run

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

Health check: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

Useful scripts:

```bash
uv run pytest
```

If you prefer pip instead of uv:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install fastapi "uvicorn[standard]" pytest httpx
uvicorn app.main:app --reload --port 8000
```

## Documentation

- [Assessment requirements](docs/assessment-requirements.md)
- [Implementation plan](docs/implementation-plan.md)
- [Architecture (provisional)](docs/architecture.md)
- [Implementation notes](docs/implementation-notes.md)
- [Testing approach](docs/testing.md)

## Not implemented yet

- SQLite schema and seed data
- Learner / progress API endpoints
- Learner progress card UI
- Chart, theme toggle UI, and submission PR description

See `docs/implementation-plan.md` for the milestone checklist.
