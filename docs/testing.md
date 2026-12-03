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
- Progress card tests in `src/App.test.tsx`: render, learner switch, empty state, loading, API error, theme toggle, module filter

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

### Frontend milestone verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 6 passed (`src/App.test.tsx`) |
| `npm run build` | Succeeded |
| Learner switch | Riley Chen loaded 100% progress from the API |
| Zero progress | Alex Rivera showed 0%, “Not started”, and an empty chart |
| API error | Stopping the API and switching learners showed the progress error |
| Themes | Light tokens on load; dark toggle set the PDF dark token values |
| Layout | Wide layout places chart and modules side by side; narrow layout stacks the nav and content |

### Not covered yet

- Formal automated contrast audit beyond using the PDF tokens
- Submission screenshots in the pull request description

Note: Pytest currently emits a Starlette deprecation warning about `httpx` / `TestClient`. It does not fail the suite; revisit if a recommended replacement becomes clear before submission.
