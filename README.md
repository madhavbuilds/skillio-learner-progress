# Skillio Learner Progress Card

Full-stack take-home: an admin **Learner Progress Card** backed by SQLite, a FastAPI API, and a React frontend.

Progress is always calculated on the **backend**. The frontend only displays API data.

**Repo:** [madhavbuilds/skillio-learner-progress](https://github.com/madhavbuilds/skillio-learner-progress)

---

## Status

| Area | Status |
| --- | --- |
| Database schema + seed data | Done |
| Learner list + progress API | Done |
| Backend progress calculations | Done |
| Backend tests (Pytest) | Done |
| Frontend scaffold + design tokens | Done |
| Progress card UI, chart, theme toggle | Done |
| Pull request write-up and screenshots | Not yet |

---

## Quick start

### 1. Backend

```bash
cd backend
uv sync
uv run python scripts/seed.py
uv run uvicorn app.main:app --reload --port 8000
```

- Health: http://127.0.0.1:8000/health  
- Docs: http://127.0.0.1:8000/docs  

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://127.0.0.1:5173  

The Vite dev server proxies `/api` to the backend, so start the API before the UI.

> Seed the database before calling the API. The SQLite file is created at `backend/data/skillio.db` and is **not** committed to Git (by design).

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python 3.12, FastAPI, SQLAlchemy |
| Database | SQLite |
| Frontend tests | Vitest, React Testing Library |
| Backend tests | Pytest |

---

## Project structure

```text
.
├── AGENTS.md                 # AI / project rules
├── README.md
├── docs/                     # Requirements, plan, architecture, notes, testing
├── frontend/                 # React + Vite app
└── backend/
    ├── app/
    │   ├── models.py         # Database schema (this is the "DB code")
    │   ├── seed.py           # Fictional seed data
    │   ├── services/         # Progress + completion logic
    │   ├── routers/          # HTTP endpoints
    │   └── ...
    ├── scripts/              # init_db.py, seed.py
    ├── data/                 # skillio.db created locally (gitignored)
    └── tests/
```

### Where is the database on GitHub?

You will **not** see `skillio.db` in the repo. Reviewers get the schema and seed from code:

- Schema: [`backend/app/models.py`](backend/app/models.py)
- Seed logic: [`backend/app/seed.py`](backend/app/seed.py)
- Create/seed command: `uv run python scripts/seed.py`

---

## API

Base URL: `http://127.0.0.1:8000`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/api/learners` | Learner id + name (for selector) |
| `GET` | `/api/learners/{id}/progress` | Progress for that learner’s earliest enrollment |

### Examples

```bash
curl http://127.0.0.1:8000/api/learners
curl http://127.0.0.1:8000/api/learners/1/progress
```

### Progress payload (shape)

```json
{
  "learner": { "id": 1, "name": "Alex Rivera" },
  "program": { "id": 1, "name": "Full-Stack Web Development" },
  "lessons_completed": 0,
  "lessons_total": 10,
  "progress_percent": 0,
  "modules_completed": 0,
  "modules_total": 3,
  "last_activity_at": null,
  "weekly_activity": []
}
```

Unknown learner → `404`.

**Multi-program rule:** if a learner has several enrollments, progress uses the **earliest** `enrolled_at`.

---

## Database seed

```bash
cd backend
uv run python scripts/seed.py
```

This command:

1. Creates tables if needed  
2. Clears existing rows  
3. Loads a clean deterministic dataset  

Current seed includes **7 tech programs** and **10 learners** at different progress stages.

Tables only (no data):

```bash
uv run python scripts/init_db.py
```

---

## Tests

```bash
# Backend (uses temporary DBs; does not touch skillio.db)
cd backend && uv run pytest

# Frontend
cd frontend && npm run test
```

---

## Design tokens

Frontend colours use the assessment tokens as CSS variables in `frontend/src/index.css` (light + `.dark`), wired into Tailwind. Do not hard-code theme colours in components.

---

## Documentation

| Doc | Contents |
| --- | --- |
| [Assessment requirements](docs/assessment-requirements.md) | Extracted brief |
| [Implementation plan](docs/implementation-plan.md) | Milestone checklist |
| [Architecture](docs/architecture.md) | System design |
| [Implementation notes](docs/implementation-notes.md) | Decisions and trade-offs |
| [Testing](docs/testing.md) | Test approach and verification |

---

## Still to submit

- Pull request description and light/dark screenshots

## Pip fallback (optional)

If you prefer not to use `uv`:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install fastapi "uvicorn[standard]" sqlalchemy pytest httpx
python scripts/seed.py
uvicorn app.main:app --reload --port 8000
```
