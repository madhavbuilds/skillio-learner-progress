# Project Rules: Skillio Learner Progress

## 1. Project Context

This repository contains a take-home assessment for Skillio.

The goal is to build a small, clean, full-stack Learner Progress Card for an admin to review learners' progress through a learning program.

The assessment should demonstrate good engineering judgement, clear architecture, reliable data handling, accessible UI, and thoughtful use of AI tools.

## 2. Recommended Technology Stack

- Frontend: React, TypeScript, Vite
- Styling: Tailwind CSS
- Backend: Python, FastAPI
- Database: SQLite
- Frontend testing: Vitest and React Testing Library
- Backend testing: Pytest

Do not introduce additional frameworks or services without a clear reason.

## 3. Development Principles

- Understand the requirements before writing code.
- Prefer simple, maintainable solutions over unnecessary abstraction.
- Keep the implementation focused on the assessment.
- Follow separation of concerns.
- Use clear names and consistent formatting.
- Avoid duplicated logic.
- Do not over-engineer.
- Do not implement features outside the assessment scope unless necessary.

## 4. AI-Assisted Development

Before making significant changes:

1. Inspect the existing repository.
2. Read the relevant project documentation.
3. Explain the proposed changes.
4. Identify files that will be created or modified.
5. Wait for approval when the change is substantial or destructive.

Never blindly accept generated code.

Review AI-generated code for:
- Correctness
- Security
- Accessibility
- Unnecessary complexity
- Incorrect assumptions
- Missing error handling
- Compatibility with the existing architecture

## 5. Code Quality

- Use TypeScript types instead of `any` wherever possible.
- Keep React components focused and reusable.
- Keep API logic separate from presentation logic.
- Calculate learner progress in the backend, not in the frontend.
- Use database relationships and constraints appropriately.
- Handle loading, empty, and error states.
- Write meaningful tests for important behaviour.
- Avoid hardcoded application data in production UI components.

## 6. Design and Accessibility

- Follow the design tokens provided in the assessment.
- Use CSS variables for the supplied theme colours.
- Support light and dark themes.
- Make the interface responsive.
- Ensure keyboard accessibility.
- Maintain WCAG AA text contrast.
- Keep the visual design minimal and professional.

## 7. Git and Documentation

- Preserve a meaningful commit history.
- Make small, focused commits.
- Do not commit secrets, local databases, virtual environments, or dependency folders.
- Keep the README accurate and easy to follow.
- Document setup, database seeding, running the application, and testing.
- Record important technical decisions and limitations.

## 8. Verification

After implementing a feature:

- Run the relevant tests.
- Run the frontend and backend.
- Check the browser console and terminal output.
- Verify the feature manually.
- Report what was tested and what remains unverified.

Never claim that a test passed unless it was actually executed.

## 9. Scope Control

The assessment is time-limited.

Prioritise:
1. Correct data model and backend calculations
2. Functional learner progress card
3. Clean and accessible UI
4. Tests and reliable setup
5. Documentation and submission quality

If time is limited, simplify optional features rather than compromising the core requirements.

## 10. Documentation Maintenance

Keep documentation aligned with the actual implementation.

After completing a meaningful milestone:

- Update implementation-plan.md with completed and remaining work.
- Update architecture.md only if the architecture changed.
- Update README.md if setup, seed, run, or test commands changed.
- Update testing.md with tests added and verification performed.
- Record important technical decisions or AI-generated mistakes
  in implementation-notes.md.

Do not rewrite documentation unnecessarily.
Do not claim tests passed unless they were executed.
Do not mark a feature complete if it is only partially implemented.

Before committing, check whether the relevant documentation
needs to be updated.