# Testing Approach

Testing strategy for the Skillio Learner Progress Card.

## Goals

- Cover important behaviour, especially backend progress calculation and frontend card states
- Keep the suite small and reliable for a time-limited take-home
- Make it easy for a reviewer to run tests from the README

## Tools

| Area | Tool | Role |
| --- | --- | --- |
| Frontend unit/component | Vitest | Test runner |
| Frontend component assertions | React Testing Library | Render components and assert accessible behaviour |
| Backend | Pytest | API, database, and calculation tests |
| Manual verification | Browser + terminal | Themes, responsive layout, keyboard use, end-to-end smoke checks |

## Commands

```bash
# Frontend
cd frontend && npm run test

# Backend (uses temporary SQLite files; does not touch backend/data/skillio.db)
cd backend && uv run pytest
```

## Frontend tests

- Scaffold smoke test exists (`src/App.test.tsx`)
- Progress card component tests — not written yet

## Backend tests

### Database and seed (`tests/test_db.py`)

- Tables are created successfully
- Foreign-key relationships work
- SQLite foreign keys are enforced
- Duplicate enrollment is prevented
- Duplicate lesson completion is prevented
- Seed creates at least five learners
- Seed is idempotent
- Learners have expected different completion states
- A completion cannot reference a lesson from another program

### API and progress (`tests/test_api.py`)

- Learner list response (id/name only, sorted)
- Valid learner progress response
- Unknown learner returns 404
- Zero progress
- Complete progress
- Module completion calculation
- Weekly activity calculation
- Last activity calculation
- Earliest-enrollment selection when multiple enrollments exist
- Health endpoint still works via TestClient

### Other

- Health endpoint smoke test (`tests/test_health.py`)

## Manual checks (planned)

- Frontend and backend start from documented commands
- Learner switching works
- Light and dark themes
- Narrow and wide layouts
- Keyboard navigation and focus visibility
- Contrast against design tokens (WCAG AA)

## Current status

### Scaffold verification (2026-12-03)

| Check | Result |
| --- | --- |
| Backend `/health` | Returned `{"status":"ok"}` |
| Frontend Vite dev server | HTTP 200 |
| `uv run pytest` | 1 passed (`tests/test_health.py`) |
| `npm run test` | 1 passed (`src/App.test.tsx` scaffold smoke test) |
| `npm run build` | Succeeded |

### Database milestone verification (2026-12-03)

| Check | Result |
| --- | --- |
| `uv run pytest` | 10 passed (health + database/seed) |
| `uv run python scripts/init_db.py` | Created `backend/data/skillio.db` |
| `uv run python scripts/seed.py` (twice) | Idempotent; counts unchanged on second run |
| Clean tech seed | 7 programs, 10 learners; seed clears rows before insert |

### API milestone verification (2026-12-03)

| Check | Result |
| --- | --- |
| `uv run pytest` | 21 passed (health + database/seed + API) |
| `GET /health` | `{"status":"ok"}` |
| `GET /api/learners` | Returned seeded learners |
| `GET /api/learners/1/progress` | Zero-progress payload for Alex Rivera |
| `GET /api/learners/99999/progress` | HTTP 404 |

### Not covered yet

- Progress card component behaviour
- Accessibility and visual regression beyond scaffold smoke checks

Note: Pytest currently emits a Starlette deprecation warning about `httpx` / `TestClient`. It does not fail the suite; revisit if a recommended replacement becomes clear before submission.
