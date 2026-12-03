# Testing Approach

Planned testing strategy for the Skillio Learner Progress Card.

## Goals

- Cover important behaviour, especially backend progress calculation and frontend card states
- Keep the suite small and reliable for a time-limited take-home
- Make it easy for a reviewer to run tests from the README

## Tools

| Area | Tool | Role |
| --- | --- | --- |
| Frontend unit/component | Vitest | Test runner |
| Frontend component assertions | React Testing Library | Render components and assert accessible behaviour |
| Backend | Pytest | API and calculation tests |
| Manual verification | Browser + terminal | Themes, responsive layout, keyboard use, end-to-end smoke checks |

## Commands

```bash
# Frontend
cd frontend && npm run test

# Backend
cd backend && uv run pytest
```

## Planned frontend tests

- At least one component test for the progress card (assessment minimum; not written yet)
- Likely focus: progress card rendering for a known progress payload, and/or empty / loading / error presentation
- Prefer asserting visible text and accessible roles over implementation details

## Planned backend tests

- Progress calculation for representative learners (not started, partial, finished) — not written yet
- Error response for a missing learner — not written yet

## Manual checks (planned)

- Frontend and backend start from documented commands
- Learner switching works
- Light and dark themes
- Narrow and wide layouts
- Keyboard navigation and focus visibility
- Contrast against design tokens (WCAG AA)

## Current status

### Scaffold verification (2026-12-03)

Executed during project initialization:

| Check | Result |
| --- | --- |
| Backend `/health` | Returned `{"status":"ok"}` |
| Frontend Vite dev server | HTTP 200 |
| `uv run pytest` | 1 passed (`tests/test_health.py`) |
| `npm run test` | 1 passed (`src/App.test.tsx` scaffold smoke test) |
| `npm run build` | Succeeded |

### Not covered yet

- Database / seed behaviour
- Progress calculation
- Learner progress API
- Progress card component behaviour
- Accessibility and visual regression beyond scaffold smoke checks

Note: Pytest currently emits a Starlette deprecation warning about `httpx` / `TestClient`. It does not fail the suite; revisit if a recommended replacement becomes clear before submission.
