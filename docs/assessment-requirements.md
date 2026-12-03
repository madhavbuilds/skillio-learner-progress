# Assessment Requirements: Skillio Learner Progress Card

Source: *Skillio Take-Home Task: Learner Progress Card* (PDF brief).

This document extracts the assessment requirements as stated in the brief. It does not add assumptions as official requirements. Project-local stack choices (for example FastAPI and SQLite) are recorded in `architecture.md` and `AGENTS.md`, not as requirements invented beyond the brief.

## Context

- Build a small, self-contained **learner progress card**: a view that shows one learner's progress, backed by a database and an API.
- Scenario: a company enrolled employees in a learning program. Programs contain modules; modules contain lessons and exercises. An admin wants to see each learner's progress at a glance.
- Time guidance: plan for about **4–5 hours**; do not spend more than **6**. If time runs out, scope down and explain what was left out in the pull request description.
- AI tools are allowed and encouraged; expect to explain how generated output was checked.
- All data must be fictional. Do not use real company or personal data.

## Functional requirements

### Database

- Create a small database with fictional data.
- Schema is the implementer's choice, but it must be able to represent:
  - learners
  - a program
  - the program's modules and lessons
  - each learner's completed lessons with completion dates
- Include a seed script with **at least 5 learners** at different stages:
  - one who has not started
  - one who has finished
  - some in between
- Anyone should be able to create and seed the database with one or two commands.
- Database choice is open in the brief (SQLite or PostgreSQL in Docker are both fine).

### API

- Build a small API that reads from the database and serves what the frontend needs (for example a list of learners and one learner's progress).
- Backend language is open in the brief; Python is welcome but not required.
- **Calculate progress on the backend**, not in the browser.
- Return sensible errors (for example for a learner that does not exist).

### Frontend progress card

The card should show:

- the learner's name and program
- overall progress as a progress bar with a percentage
- modules completed out of total
- a small chart of lessons completed per week (any chart library, or custom SVG)
- the date of the learner's last activity

Also required:

- the admin can switch between learners
- loading, empty (a learner who has not started), and error states are handled
- the card works in light and dark themes and on narrow and wide screens
- everything can be used with the keyboard
- text meets WCAG AA contrast
- at least one component test (Vitest is mentioned; any test runner is fine)
- a subtle transition on the progress bar is welcome
- keep the rest calm and readable; design style is deliberately restrained

Build the progress card in **React with TypeScript**, styled with **Tailwind CSS** using the design tokens below.

## Design requirements

Use the following tokens for all colours, as CSS custom properties wired into the Tailwind config. Do not hard-code colours in components. Values are made up for this task.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-bg` | `#FFFFFF` | `#121418` | Page background |
| `--color-surface` | `#F6F7F9` | `#1B1E24` | Card background |
| `--color-text` | `#1A1D23` | `#EEF0F3` | Main text |
| `--color-muted` | `#5B6270` | `#A3AAB6` | Secondary text, labels |
| `--color-accent` | `#2457D6` | `#7AA2FF` | Progress fill, focus ring, links |
| `--color-track` | `#E3E6EB` | `#2C313A` | Empty part of progress bar, chart grid |
| `--color-success` | `#1E7F4F` | `#4CC38A` | Completed state |

Additional design rules from the brief:

- Spacing should follow a **4 px** scale
- The card should use a single corner radius of **12 px**

## Accessibility requirements

- Keyboard usable for everything
- Text contrast meets **WCAG AA**

## Testing requirements

- At least one component test
- Everything should run from the README without surprises

## Submission requirements

Submit a link to a GitHub repository (public, or private and shared with the reviewer account named in the brief) containing:

- code for the database, API, and frontend
- a README explaining how to set up, seed, and run everything
- the pull request description

Keep the commit history as it is.

### Pull request description

At Skillio every change ships as a pull request that a reviewer reads before looking at the code. Provide the PR description as an actual draft PR or a `PULL_REQUEST.md` file. Include:

1. **Summary** — what the change does and why, in a few sentences
2. **What changed** — main parts (database, API, frontend), and any decisions or trade-offs
3. **How to test** — steps a reviewer can follow to run and check it
4. **Screenshots** — the card in light and dark themes
5. **AI notes** — which AI tools were used, for what, and at least one thing they got wrong and how it was noticed and fixed
6. **Known limitations and next steps** — what was left out or would be improved with more time

## Evaluation criteria

Reviewers do not expect perfection. They look at how the work was approached more than polish. In particular:

- **Frontend quality** — clean TypeScript types, consistent use of the tokens, both themes, responsive layout, keyboard use and contrast
- **Data and API** — a sensible schema, correct progress calculation, and clear error handling
- **Testing and quality** — the component test, and whether everything runs from the README without surprises
- **Communication** — a clear, honest pull request description
- **Judgement** — how AI tools were used and what was prioritised

Afterwards there is a 45-minute conversation with Stefan and the CTO to walk through the solution and discuss how it would be extended.

## Guidance on ambiguity

Where something is not specified, make a reasonable choice and note it in the pull request description. Questions can be emailed to Stefan.
