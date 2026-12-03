# Implementation Plan

Practical milestone plan for the Skillio Learner Progress Card take-home. Checkboxes are updated only after work is completed and verified.

## Milestone 1: Project setup

- [x] Create repository documentation (`docs/assessment-requirements.md`, plan, architecture, notes, testing)
- [x] Scaffold `frontend/` (React, TypeScript, Vite, Tailwind CSS)
- [x] Scaffold `backend/` (Python, FastAPI, Pytest)
- [x] Add root `.gitignore` and initial README setup instructions
- [x] Verify frontend and backend start independently

## Milestone 2: Database schema and seed data

- [x] Design SQLite schema for learners, program, modules, lessons, and lesson completions
- [x] Implement database models / tables and constraints
- [x] Create seed script with at least 5 learners at different stages (not started, finished, in between)
- [x] Document one- or two-command create/seed flow in README
- [x] Verify seed data loads correctly

## Milestone 3: Backend API and progress calculations

- [x] Implement list-learners endpoint
- [x] Implement learner progress endpoint
- [x] Calculate progress on the backend (overall percentage, modules completed, weekly lesson completions, last activity)
- [x] Return sensible errors for missing learners and other failure cases
- [x] Add backend tests for progress calculation and error handling
- [x] Verify API responses manually

## Milestone 4: Frontend learner progress card

- [ ] Fetch learners and selected learner progress from the API
- [ ] Render learner name and program
- [ ] Render overall progress bar with percentage
- [ ] Render modules completed out of total
- [ ] Render last activity date
- [ ] Support switching between learners
- [ ] Handle loading, empty (not started), and error states

## Milestone 5: Chart, theme, and responsive states

- [ ] Add lessons-completed-per-week chart
- [ ] Complete theme switching UI on top of wired design tokens
- [ ] Ensure responsive layout on narrow and wide screens
- [ ] Add subtle progress bar transition
- [ ] Keep visual design calm and restrained

## Milestone 6: Testing, accessibility, and final review

- [ ] Add at least one frontend component test for the progress card (Vitest + React Testing Library)
- [ ] Verify keyboard accessibility
- [ ] Verify WCAG AA text contrast against design tokens
- [ ] Run frontend and backend tests
- [ ] Manual review of loading / empty / error / theme / responsive behaviour

## Milestone 7: README and submission preparation

- [ ] Finalize README (setup, seed, run, test)
- [ ] Write pull request description (`PULL_REQUEST.md` or draft PR) with required sections
- [ ] Capture light and dark screenshots
- [ ] Record AI notes, limitations, and next steps
- [ ] Final consistency check across docs and implementation
