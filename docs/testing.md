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
- Progress card tests in `src/App.test.tsx`: render, search, employee dropdown (keyboard), previous/next learner buttons, empty state, loading, API error, retry after error, chart week keyboard focus + tooltip, theme toggle, module filter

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
- Quiet weeks between activity are returned with a zero count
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

### Redesign verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 7 passed (`src/App.test.tsx`) |
| `npx tsc -b` / `npm run build` | Succeeded |
| `npm run lint` | No errors; 4 pre-existing `set-state-in-effect` warnings |
| `uv run pytest` | 21 passed |
| Browser, light theme | Alex Rivera (0%, empty chart), Casey Nguyen (50%, quiet weeks shown as flat) |
| Browser, dark theme | Riley Chen (100%, success fills, all modules Done) |
| Narrow viewport (~600px) | Header, search, and card stack cleanly |
| Keyboard | Focus ring visible on controls; search combobox usable with arrows/Enter |
| Console | No errors |
| Contrast (computed) | Muted, accent, and success text on surface pass AA in both themes |

### Full-screen layout verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 7 passed |
| `npx tsc -b` / `npm run build` | Succeeded |
| `uv run pytest` | 21 passed |
| No page scroll (iframe probes) | 0 px page and pane overflow at 1024×700, 1280×720, 1366×768, 1440×900, 1470×745 |
| Horizontal overflow | 0 px at 390 px and 768 px wide |
| Rule scan | No hex/rgba colours or default shadows in components; only `rounded-card`; no half-step spacing; no `any` |
| Console | No errors |

### Employee dropdown and restructure verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 8 passed |
| `npx tsc -b` / `npm run build` | Succeeded |
| `npm run lint` | No warnings or errors |
| Browser | Dropdown lists all 10 employees; End + Enter picks the last one; search "jor" finds Jordan Lee; stepper moves to the next learner |
| Layout | No page or horizontal overflow at 1470×801 |
| Console | No errors |

### Visual polish verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 10 passed |
| `npx tsc -b` / `npm run build` / `npm run lint` | Succeeded; 0 lint warnings |
| `uv run pytest` | 21 passed |
| Token audit (grep) | No hex/rgba/`color-mix`/shadow/opacity colours in components; only `rounded-card`; no half-step spacing; no `any` |
| No-scroll layout | All 10 learners fit with 0 px page or pane overflow at 1024×700 and 1280×720; also checked 1366×768 and 1470×745 |
| Chart | Hover tooltip; click + ArrowRight moves focus and keeps the tooltip |
| Count-up | Sampled 32% → 67% → 86% → 96% → 100% |
| Error + retry | Simulated progress 500 shows "Progress unavailable"; Try again reloads the learner |
| Theme fade | Background mid-transition grey, then dark; helper class removed after 300 ms |
| Console | No errors |

### WCAG AA contrast audit (2026-12-03)

Measured WCAG relative-luminance ratios for actual component pairings (PDF token hex values; light and dark). PDF tokens were not changed.

| Pairing | Light | Dark | Need | Result |
| --- | ---: | ---: | ---: | --- |
| text / bg | 16.88 | 16.15 | 4.5 | PASS |
| text / surface | 15.75 | 14.62 | 4.5 | PASS |
| muted / bg | 6.13 | 7.89 | 4.5 | PASS |
| muted / surface | 5.72 | 7.14 | 4.5 | PASS |
| accent / bg | 6.16 | 7.41 | 4.5 | PASS |
| accent / surface | 5.75 | 6.71 | 4.5 | PASS |
| success / bg | 5.00 | 8.32 | 4.5 | PASS |
| success / surface | 4.66 | 7.54 | 4.5 | PASS |
| bg / text (inverted controls) | 16.88 | 16.15 | 4.5 | PASS |
| bg / accent (avatar / highlight) | 6.16 | 7.41 | 4.5 | PASS |
| text / track (default avatar chip) | 13.49 | 11.44 | 4.5 | PASS |
| accent fill / track | 4.92 | 5.25 | 3.0 | PASS |
| success fill / track | 3.99 | 5.90 | 3.0 | PASS |
| focus accent / bg | 6.16 | 7.41 | 3.0 | PASS |
| focus accent / surface | 5.75 | 6.71 | 3.0 | PASS |
| muted border / bg (controls after fix) | 6.13 | 7.89 | 3.0 | PASS |
| muted border / surface | 5.72 | 7.14 | 3.0 | PASS |
| track / bg (empty bars, separators) | 1.25 | 1.41 | 3.0 | N/A decorative* |
| track / surface | 1.17 | 1.28 | 3.0 | N/A decorative* |

\*Empty progress tracks, chart baselines, and non-interactive separators stay on `track`. Progress and module state are also available as text / `aria-valuenow` / labels.

Fixes applied: control borders and not-started status rules → `muted`; theme toggle selected → `bg-text text-bg`; list active option → inset `ring-accent`.

| Check | Result |
| --- | --- |
| `npm run test` | 10 passed |
| `npm run build` | Succeeded |

### Not covered yet

- Submission screenshots in the pull request description

Note: Pytest currently emits a Starlette deprecation warning about `httpx` / `TestClient`. It does not fail the suite; revisit if a recommended replacement becomes clear before submission.

### Responsive pass verification (2026-12-03)

| Check | Result |
| --- | --- |
| `npm run test` | 10 passed |
| `npm run build` / `npx oxlint` | Succeeded; 0 lint warnings |
| Horizontal overflow (iframe probes, all 10 learners) | 0 px at 320×568, 390×844, 667×375, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080 |
| Chart tooltips | Every bar focused for every learner at those sizes; no tooltip outside the viewport |
| No-scroll layout | 0 px page and pane overflow at 1024×768, 1280×720, 1440×900, 1920×1080 |
| Visual | Header rows and picker dropdown checked at 320, 390, and 768 px |
| Console | No errors |
| Not verified | Real iOS/Android devices (iOS focus-zoom fix and `pointer-coarse` sizes are untested on hardware) |

### Code quality audit verification (2026-12-03)

| Check | Result |
| --- | --- |
| `uv run pytest` | 21 passed, 1 warning (Starlette `httpx` deprecation, third-party) |
| `npm run test` | 11 passed (2 files; new `format.test.ts`) |
| `npm run build` / `npm run lint` | Succeeded; 0 lint warnings |
| `scripts/seed.py` | 7 programs, 10 learners, 15 modules, 43 lessons, 21 enrollments, 73 completions |
| API vs `types.ts` | Every field of `/api/learners` and `/api/learners/{id}/progress` matches the TypeScript types; unknown learner returns 404 |
| Module order | Modules inserted out of order come back sorted by `position` |
| Browser | Switching through 4 learners makes one progress request each; name, percent, and counter update together; no console errors |
