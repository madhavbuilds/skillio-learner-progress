# Skillio Learner Progress Card

Full-stack take-home: an admin view of one learner’s progress through a learning program.

Progress is always calculated on the **backend**. The frontend only displays API data.

**Repo:** [madhavbuilds/skillio-learner-progress](https://github.com/madhavbuilds/skillio-learner-progress)

---

## Prerequisites

- **Node.js** 20+ (for the frontend)
- **Python** 3.12+
- **[uv](https://docs.astral.sh/uv/)** (recommended for the backend). A pip fallback is at the bottom.

---

## Quick start

Use two terminals. Seed and start the API first, then the UI.

### 1. Backend — setup, seed, run

```bash
cd backend
uv sync
uv run python scripts/seed.py
uv run uvicorn app.main:app --reload --port 8000
```

| Check | URL |
| --- | --- |
| Health | http://127.0.0.1:8000/health |
| OpenAPI docs | http://127.0.0.1:8000/docs |

`scripts/seed.py` creates tables if needed, clears existing rows, and loads a deterministic fictional dataset. The SQLite file is written to `backend/data/skillio.db` and is **gitignored** (by design).

Tables only (no data):

```bash
cd backend
uv run python scripts/init_db.py
```

### 2. Frontend — setup and run

```bash
cd frontend
npm install
npm run dev
```

App: http://127.0.0.1:5173

Vite proxies `/api` to `http://127.0.0.1:8000`, so the API must be running for the UI to load learners.

### 3. What to click through

After both servers are up:

1. Open http://127.0.0.1:5173
2. **Alex Rivera** — not started (0%)
3. **Casey Nguyen** — in progress (quiet weeks in the chart)
4. **Riley Chen** — completed (100%)
5. Switch learners with search, the employee dropdown, or previous/next
6. Toggle **Light** / **Dark**

---

## Screenshots

Casey Nguyen at 50% progress (same learner in both themes):

### Light theme

![Learner progress card in light theme](docs/screenshots/learner-progress-light.png)

### Dark theme

![Learner progress card in dark theme](docs/screenshots/learner-progress-dark.png)

---

## Tests

```bash
# Backend (temporary SQLite files; does not touch backend/data/skillio.db)
cd backend && uv run pytest

# Frontend
cd frontend && npm run test

# Frontend production build (optional smoke check)
cd frontend && npm run build
```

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
├── AGENTS.md
├── README.md
├── docs/                     # Requirements, plan, architecture, notes, testing
├── frontend/                 # React + Vite app
└── backend/
    ├── app/
    │   ├── models.py         # Schema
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
- Create/seed: `uv run python scripts/seed.py`

Current seed: **7** tech programs and **10** learners at different stages (not started, finished, and in between).

---

## API

Base URL: `http://127.0.0.1:8000`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/api/learners` | Learner id + name (sorted by name) |
| `GET` | `/api/learners/{id}/progress` | Progress for that learner’s earliest enrollment |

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
  "weekly_activity": [],
  "modules": [
    {
      "id": 1,
      "title": "Frontend Basics",
      "position": 1,
      "lessons_completed": 0,
      "lessons_total": 4,
      "progress_percent": 0,
      "completed": false
    }
  ]
}
```

Unknown learner → `404`.

**Multi-enrollment rule:** if a learner has several enrollments, progress uses the **earliest** `enrolled_at`.

**Weekly activity:** ISO weeks from the first to the last completion, including zero-count weeks in between.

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

- Pull request description (embed or link these screenshots in the PR write-up)

---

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
