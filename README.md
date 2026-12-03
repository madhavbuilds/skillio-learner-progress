# Skillio Learner Progress Card

Take-home assessment: a small full-stack learner progress card for an admin to review how learners are progressing through a learning program.

Current progress: project setup, **database schema + seed data**, and the **learner progress API** are in place. The progress card UI is not implemented yet.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | SQLite |
| Frontend tests | Vitest, React Testing Library |
| Backend tests | Pytest |

## Project structure

```text
.
├── AGENTS.md              # Project rules for AI-assisted development
├── README.md
├── docs/                  # Requirements, plan, architecture, notes, testing
├── frontend/              # React + Vite app
└── backend/               # FastAPI app + SQLite
    ├── app/               # Models, db helpers, seed logic
    ├── scripts/           # init_db.py, seed.py
    ├── data/              # Local SQLite DB (gitignored)
    └── tests/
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

API examples (seed the database first):

```bash
curl http://127.0.0.1:8000/api/learners
curl http://127.0.0.1:8000/api/learners/1/progress
```

- `GET /api/learners` — learner id + name for the selector
- `GET /api/learners/{id}/progress` — progress for the learner’s earliest enrollment (404 if unknown)

### Database initialize and seed

SQLite file: `backend/data/skillio.db` (created automatically; ignored by Git).

```bash
cd backend
uv sync

# Create tables only
uv run python scripts/init_db.py

# Create tables (if needed) and seed fictional tech-program data
# Clears existing seed rows first, then inserts a clean deterministic dataset
uv run python scripts/seed.py
```

For local development, running the seed script alone is enough; it initializes tables first and replaces prior seed data safely.

### Backend tests

```bash
cd backend
uv run pytest
```

Tests use temporary SQLite databases and do not modify `backend/data/skillio.db`.

If you prefer pip instead of uv:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install fastapi "uvicorn[standard]" sqlalchemy pytest httpx
uvicorn app.main:app --reload --port 8000
```

## Documentation

- [Assessment requirements](docs/assessment-requirements.md)
- [Implementation plan](docs/implementation-plan.md)
- [Architecture](docs/architecture.md)
- [Implementation notes](docs/implementation-notes.md)
- [Testing approach](docs/testing.md)

## Not implemented yet

- Learner progress card UI
- Chart, theme toggle UI, and submission PR description

See `docs/implementation-plan.md` for the milestone checklist.
