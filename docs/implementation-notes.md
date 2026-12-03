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

### 2026-12-03 — Visual redesign of the progress card

- **Typography carries the design** instead of extra colour: Instrument Serif for display (name, percentage, section titles), Geist for UI text, Geist Mono for labels and numerals. Fonts are self-hosted through `@fontsource` packages, so there are no external font requests. Colours are still only the assessment tokens.
- **Segmented overall bar:** the overall progress bar is split into one segment per module, sized by lesson count and filled from the API's module percent. It is still a single `progressbar` announcing the backend's overall percent. Completed modules fill with `--color-success`.
- **Modules as a syllabus:** numbered rows with one pip per lesson instead of a bar per module.
- **Weekly chart:** rebuilt as HTML bars with direct value labels, so text does not scale with an SVG `viewBox`.
- **Quiet weeks (backend):** `weekly_activity` now includes zero-count weeks between the first and last activity. Before this, weeks such as Sep 8 and Sep 29 were drawn next to each other, which hid the gap. The fill happens in `services/progress.py` so the browser still does not calculate progress data.
- **Previous / next learner buttons** next to the search, for an admin reviewing learners one after another.
- **Contrast check caught a problem:** success text on a 14% success tint measured 3.89:1 in the light theme, below AA. Status badges are outlined on the surface instead (4.66:1 light, 7.54:1 dark).
- **Test fallout:** module titles now also appear as labels under the segmented bar, so `getByText('Frontend Basics')` matched twice. Tests now query within the `Modules` region.

### 2026-12-03 — Full-screen, no-scroll layout

- **The card box is gone.** The progress view now fills the viewport as a split screen: the learner summary on the left as a full-height `--color-surface` panel (the brief's "card background" token), and the weekly chart and modules on the right on `--color-bg`. Trade-off: the brief describes a "card" with a 12 px radius. A full-bleed panel has no corners, so the 12 px radius now applies to controls, badges, and bars only.
- **No page scroll on desktop.** At `lg` and above the page is `100dvh` tall. The chart takes whatever height is left, and each pane can scroll internally as a fallback for very short windows. Measured with same-origin iframes: no page or pane overflow at 1024×700, 1280×720, 1366×768, 1440×900, and 1470×745, for the empty, five-week, and two-module learners. Below `lg` the panes stack and the page scrolls normally, because a phone cannot fit everything.
- **Distinctive pieces:** the overall percentage is set in a serif that scales with the viewport (`clamp` on width and height) with an italic muted `%`. A `‹ 03 / 10 ›` stepper sits in the top bar. Modules are side-by-side numbered columns whose top rule shows their state.
- **Rule fixes found in review:** the search dropdown used Tailwind's default black `shadow-xl`, which is a colour outside the tokens. It now uses `shadow-text/10`. The overall percent is split across two elements for styling, so the tests now assert the progress bar's `aria-valuenow` (the backend value) instead of matching the text `0%`.
- **Mobile bug caught in the browser:** the grid column grew to fit the non-wrapping badge and program name, which caused horizontal scrolling at 390 px. Fixed with `grid-cols-[minmax(0,1fr)]`.

### 2026-12-03 — Responsive pass for phones and tablets

- **Header squeezed on phones.** Search, employee picker, and stepper shared one row, so at 320–390 px the search box showed only "S" and the picker collapsed to its avatar. Now, below `xl`, the brand and theme toggle share the top row and the learner controls get a full-width row of their own. On phones the search box has its own row, with the picker and stepper below it. At `xl` and above everything fits on one line.
- **Orphaned theme toggle on tablets.** At 768 and 1024 px the header wrapped into three rows with the toggle alone on the last one. It is now pinned top-right. The header at 1024 px stays 115 px tall, so the desktop no-scroll layout still fits.
- **Picker dropdown off-screen.** It was anchored to the right edge of a narrow button. On phones it now opens from the left.
- **Summary card on narrow screens.** The program name truncated to "FULL-…" because the status badge took the room. The row now wraps, so the badge drops below the name. Below 400 px the stats use two columns, with "Last active" spanning the full width.
- **Touch.** The search input is 16 px on touch devices, so iOS Safari no longer zooms the page when it is focused. The theme toggle, module filter, and "Clear" button get taller hit areas on coarse pointers (`pointer-coarse:`). Mouse layouts are unchanged.

### 2026-12-03 — Employee dropdown and code structure

- **Employee dropdown next to the search bar.** The admin can now open a dropdown listing every employee, as well as searching by name. A sidebar roster was tried first and dropped in favour of the dropdown, which keeps the full-width layout.
- **Bug found while doing this:** focusing the old search field showed only the learner already selected, because their name stayed in the box and acted as a filter. The search bar now starts empty and only lists matches once you type.
- **Restructure:** data fetching moved to `hooks/useLearners.ts` and theme handling to `hooks/useTheme.ts`. The header, stepper, shared option row, avatar, and icons are now their own components. The `Theme` type is declared once in `types.ts`. Removed the unused `--color-success-soft` token.
- **Lint now clean.** The data hooks work out "loading" from whether the stored result matches the selected learner, instead of setting state at the start of an effect. That removed the remaining `set-state-in-effect` warnings.

### 2026-12-03 — Visual polish and strict token compliance

- **Interactive weekly chart:** every week is a button with a full spoken label ("Week of Oct 13 – 19: 3 lessons"). The chart is one tab stop with arrow / Home / End movement (roving tabindex). Hovering or focusing a week shows a tooltip with the date range. Hover and focus are tracked separately; an early version hid the tooltip of a keyboard-focused week when the mouse left the chart.
- **Count-up percentage** (`hooks/useCountUp.ts`): the big number eases from 0 to the API value. Screen readers get the final value from a visually hidden line. It is skipped under `prefers-reduced-motion`, and in jsdom (no `matchMedia`).
- **Error states with retry:** the list and progress errors are now a designed `ErrorState` with a **Try again** button. The hooks expose `retry()`.
- **Theme switch fades:** `useTheme` adds a `theme-switching` class for 300 ms, so colours ease only during a switch. Disabled for reduced motion.
- **Strict token audit against the brief:** removed the derived `--color-accent-soft` tint, all shadows, and `opacity` used as colour (tooltip text, disabled controls). Changed the skeleton shimmer to blend only `track` and `surface`. Every colour in the UI is now one of the seven tokens used directly.
- **Card radius restored:** the learner panel is a card again (`rounded-card`, 12 px, inset in the full-screen layout), so the brief's "card uses a single 12 px radius" is met literally. The rest of the page stays full-bleed.

### 2026-12-03 — README finalized for reviewers

- Rewrote Quick start around setup → seed → run → test, with prerequisites, proxy note, and a short click-through (Alex / Casey / Riley).
- Progress payload example now includes `modules[]`. Status table dropped “UI not done”; only PR write-up / screenshots remain open.

### 2026-12-03 — WCAG AA contrast audit (component pairings)

- Measured relative luminance contrast for real component pairings in both themes using the PDF token hex values (not assumed from the table alone).
- **Text:** main, muted, accent, and success on `bg` / `surface` all meet AA (≥ 4.5:1). Inverted `bg` on `text` / `accent` (logo, active filters, avatars, tooltips) also pass.
- **Graphics:** accent and success fills against `track` meet ≥ 3:1 for progress/chart meaning. Empty `track` vs `bg`/`surface` is below 3:1 and stays decorative; progress also has text / `aria-valuenow`.
- **Fixes (tokens unchanged):** interactive control borders that used `track` (~1.2:1) now use `muted` (≥ 5.7:1). Theme toggle selected state uses `bg-text text-bg` instead of low-contrast `surface` on `bg`. Status / not-started module rules use `border-muted`. Active list options use an inset `ring-accent` instead of a near-invisible `bg-bg` wash.


### 2026-12-03 — Code quality audit and cleanup

- **Removed dead backend code.** `db.get_engine()` was never called, and the `:memory:` branches in `create_db_engine` were never used (all tests use a temporary file). The seed's `reset` flag was always `True`, and `ENROLLMENTS` only repeated the keys of `ENROLLMENT_DATES`.
- **Removed duplicate ordering.** `get_learner_progress` re-sorted modules that the `Program.modules` relationship already orders by `position`. Checked by inserting modules out of order: they still come back in position order.
- **Removed CORS middleware.** The frontend uses relative `/api` URLs, and Vite proxies them in both `dev` and `preview`, so requests are same-origin and the middleware never ran. It also allowed credentials and all methods, which the app does not need. If the frontend is ever served from a different origin, CORS needs to come back.
- **Bug fixed: status badge from rounded percent.** The frontend chose "Completed" when `progress_percent >= 100`. Python rounds 199/200 to 100%, so a learner with one lesson left would show "Completed". The status now compares `lessons_completed` with `lessons_total`. Added `format.test.ts`.
- **Test hygiene.** Global `fetch` stubs are reset after each test (`vi.unstubAllGlobals()`), and a leftover `user.clear()` from when the search box was pre-filled is gone.
- **Left as is, on purpose:** the pytest `httpx` deprecation warning comes from Starlette's test client and would need a dependency change; `@types/node` is used by `tsconfig.node.json`; `scripts/init_db.py` is documented in the README.
