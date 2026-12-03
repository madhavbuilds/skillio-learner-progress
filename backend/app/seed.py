from __future__ import annotations

from datetime import datetime

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.models import Enrollment, Learner, Lesson, LessonCompletion, Module, Program
from app.services.completions import record_lesson_completion

# Primary program used by tests and the progress-card focus.
PROGRAM_NAME = "Full-Stack Web Development"

PROGRAMS: list[dict] = [
    {
        "name": PROGRAM_NAME,
        "description": "Build complete web apps with HTML, CSS, JavaScript, APIs, and databases.",
        "modules": [
            (
                "Frontend Basics",
                ["HTML structure", "CSS layout", "Responsive design", "DOM interaction"],
            ),
            (
                "JavaScript Essentials",
                ["Variables and functions", "Async fetch", "Forms and validation"],
            ),
            (
                "Backend Intro",
                ["REST APIs", "Auth basics", "Persist data with SQL"],
            ),
        ],
    },
    {
        "name": "Python Backend Engineering",
        "description": "Write reliable Python APIs, services, and data layers.",
        "modules": [
            (
                "Python Foundations",
                ["Typing and modules", "Virtual environments", "Testing with pytest"],
            ),
            (
                "APIs with FastAPI",
                ["Routing and schemas", "Dependency injection", "Error handling"],
            ),
        ],
    },
    {
        "name": "React Frontend Mastery",
        "description": "Build accessible React interfaces with modern TypeScript patterns.",
        "modules": [
            (
                "React Core",
                ["Components and props", "State and effects", "Lists and keys"],
            ),
            (
                "UI Quality",
                ["Forms", "Accessibility basics", "Component testing"],
            ),
        ],
    },
    {
        "name": "Cloud and DevOps Fundamentals",
        "description": "Ship software with containers, CI, and cloud primitives.",
        "modules": [
            (
                "Containers",
                ["Docker images", "Compose for local stacks"],
            ),
            (
                "Delivery",
                ["CI pipelines", "Environment config", "Basic monitoring"],
            ),
        ],
    },
    {
        "name": "Data Engineering Essentials",
        "description": "Move and shape data safely for analytics and products.",
        "modules": [
            (
                "Data Modeling",
                ["Tables and keys", "ETL basics", "Data quality checks"],
            ),
            (
                "Pipelines",
                ["Batch jobs", "Scheduling", "Simple warehouse queries"],
            ),
        ],
    },
    {
        "name": "Mobile App Development",
        "description": "Create mobile experiences with shared UI and device APIs.",
        "modules": [
            (
                "Mobile UI",
                ["Screens and navigation", "Lists and forms"],
            ),
            (
                "Device Features",
                ["Local storage", "Network sync", "Push notifications intro"],
            ),
        ],
    },
    {
        "name": "Cybersecurity Basics",
        "description": "Protect apps and users with practical security habits.",
        "modules": [
            (
                "Secure Coding",
                ["Input validation", "Secrets handling", "OWASP top risks"],
            ),
            (
                "Operations Security",
                ["Access control", "Logging and alerts"],
            ),
        ],
    },
]

LEARNERS: list[tuple[str, str]] = [
    ("Alex Rivera", "alex.rivera@example.com"),
    ("Jordan Lee", "jordan.lee@example.com"),
    ("Sam Okonkwo", "sam.okonkwo@example.com"),
    ("Riley Chen", "riley.chen@example.com"),
    ("Casey Nguyen", "casey.nguyen@example.com"),
    ("Morgan Patel", "morgan.patel@example.com"),
    ("Taylor Brooks", "taylor.brooks@example.com"),
    ("Jamie Soto", "jamie.soto@example.com"),
    ("Quinn Alvarez", "quinn.alvarez@example.com"),
    ("Avery Kim", "avery.kim@example.com"),
]

# email -> program name -> list of (lesson_index, completed_at)
COMPLETION_PLANS: dict[str, dict[str, list[tuple[int, datetime]]]] = {
    # Not started on primary program
    "alex.rivera@example.com": {
        PROGRAM_NAME: [],
        "Cybersecurity Basics": [],
    },
    # Early progress
    "jordan.lee@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 10, 6, 10, 0)),
            (1, datetime(2025, 10, 8, 11, 30)),
            (2, datetime(2025, 10, 13, 9, 15)),
        ],
        "React Frontend Mastery": [
            (0, datetime(2025, 10, 15, 10, 0)),
            (1, datetime(2025, 10, 16, 11, 0)),
        ],
    },
    # Substantial progress on primary
    "sam.okonkwo@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 9, 15, 9, 0)),
            (1, datetime(2025, 9, 17, 10, 0)),
            (2, datetime(2025, 9, 19, 14, 0)),
            (3, datetime(2025, 9, 22, 11, 0)),
            (4, datetime(2025, 9, 24, 15, 30)),
            (5, datetime(2025, 9, 29, 10, 0)),
            (6, datetime(2025, 10, 1, 13, 0)),
            (7, datetime(2025, 10, 6, 9, 45)),
        ],
        "Python Backend Engineering": [
            (0, datetime(2025, 10, 8, 10, 0)),
            (1, datetime(2025, 10, 9, 11, 0)),
            (2, datetime(2025, 10, 10, 9, 0)),
            (3, datetime(2025, 10, 14, 14, 0)),
        ],
    },
    # Fully completed primary program (10 lessons)
    "riley.chen@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 8, 4, 9, 0)),
            (1, datetime(2025, 8, 5, 10, 0)),
            (2, datetime(2025, 8, 7, 11, 0)),
            (3, datetime(2025, 8, 8, 13, 0)),
            (4, datetime(2025, 8, 11, 9, 30)),
            (5, datetime(2025, 8, 12, 14, 0)),
            (6, datetime(2025, 8, 14, 16, 0)),
            (7, datetime(2025, 8, 18, 10, 0)),
            (8, datetime(2025, 8, 20, 11, 30)),
            (9, datetime(2025, 8, 22, 9, 0)),
        ],
        "Cloud and DevOps Fundamentals": [
            (0, datetime(2025, 9, 2, 9, 0)),
            (1, datetime(2025, 9, 3, 10, 0)),
            (2, datetime(2025, 9, 4, 11, 0)),
            (3, datetime(2025, 9, 8, 9, 0)),
            (4, datetime(2025, 9, 9, 14, 0)),
        ],
    },
    # Varied / skip pattern on primary
    "casey.nguyen@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 9, 8, 10, 0)),
            (1, datetime(2025, 9, 10, 11, 0)),
            (5, datetime(2025, 9, 29, 13, 0)),
            (7, datetime(2025, 10, 2, 9, 30)),
            (9, datetime(2025, 10, 8, 16, 0)),
        ],
        "Mobile App Development": [
            (0, datetime(2025, 10, 10, 10, 0)),
            (1, datetime(2025, 10, 13, 11, 0)),
        ],
    },
    "morgan.patel@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 9, 1, 9, 0)),
            (1, datetime(2025, 9, 3, 10, 0)),
            (2, datetime(2025, 9, 5, 11, 0)),
            (3, datetime(2025, 9, 8, 14, 0)),
        ],
        "Data Engineering Essentials": [
            (0, datetime(2025, 9, 15, 10, 0)),
            (1, datetime(2025, 9, 17, 11, 0)),
            (2, datetime(2025, 9, 19, 9, 0)),
        ],
    },
    "taylor.brooks@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 10, 1, 9, 0)),
            (1, datetime(2025, 10, 2, 10, 0)),
        ],
        "Python Backend Engineering": [],
    },
    "jamie.soto@example.com": {
        "React Frontend Mastery": [
            (0, datetime(2025, 10, 6, 9, 0)),
            (1, datetime(2025, 10, 7, 10, 0)),
            (2, datetime(2025, 10, 8, 11, 0)),
            (3, datetime(2025, 10, 13, 9, 0)),
            (4, datetime(2025, 10, 14, 14, 0)),
            (5, datetime(2025, 10, 15, 16, 0)),
        ],
        "Cybersecurity Basics": [
            (0, datetime(2025, 10, 20, 10, 0)),
            (1, datetime(2025, 10, 21, 11, 0)),
        ],
    },
    "quinn.alvarez@example.com": {
        PROGRAM_NAME: [
            (0, datetime(2025, 8, 18, 9, 0)),
            (1, datetime(2025, 8, 19, 10, 0)),
            (2, datetime(2025, 8, 21, 11, 0)),
            (3, datetime(2025, 8, 25, 9, 0)),
            (4, datetime(2025, 8, 26, 14, 0)),
            (5, datetime(2025, 8, 28, 15, 0)),
            (6, datetime(2025, 9, 1, 10, 0)),
            (7, datetime(2025, 9, 3, 11, 0)),
            (8, datetime(2025, 9, 8, 9, 0)),
            (9, datetime(2025, 9, 10, 13, 0)),
        ],
        "Cloud and DevOps Fundamentals": [
            (0, datetime(2025, 9, 15, 9, 0)),
            (2, datetime(2025, 9, 22, 10, 0)),
        ],
    },
    "avery.kim@example.com": {
        "Data Engineering Essentials": [
            (0, datetime(2025, 10, 1, 9, 0)),
            (1, datetime(2025, 10, 3, 10, 0)),
            (2, datetime(2025, 10, 6, 11, 0)),
            (3, datetime(2025, 10, 8, 9, 0)),
        ],
        "Mobile App Development": [
            (0, datetime(2025, 10, 13, 10, 0)),
        ],
        "Cybersecurity Basics": [],
    },
}

# Distinct enrollment dates per learner + program (must cover every COMPLETION_PLANS key).
ENROLLMENT_DATES: dict[str, dict[str, datetime]] = {
    "alex.rivera@example.com": {
        PROGRAM_NAME: datetime(2025, 10, 1, 9, 0),
        "Cybersecurity Basics": datetime(2025, 10, 20, 11, 0),
    },
    "jordan.lee@example.com": {
        PROGRAM_NAME: datetime(2025, 9, 22, 10, 0),
        "React Frontend Mastery": datetime(2025, 10, 10, 14, 30),
    },
    "sam.okonkwo@example.com": {
        PROGRAM_NAME: datetime(2025, 9, 1, 8, 30),
        "Python Backend Engineering": datetime(2025, 9, 28, 13, 0),
    },
    "riley.chen@example.com": {
        PROGRAM_NAME: datetime(2025, 7, 28, 9, 0),
        "Cloud and DevOps Fundamentals": datetime(2025, 8, 25, 10, 15),
    },
    "casey.nguyen@example.com": {
        PROGRAM_NAME: datetime(2025, 8, 18, 11, 0),
        "Mobile App Development": datetime(2025, 10, 3, 15, 0),
    },
    "morgan.patel@example.com": {
        PROGRAM_NAME: datetime(2025, 8, 25, 9, 30),
        "Data Engineering Essentials": datetime(2025, 9, 8, 12, 0),
    },
    "taylor.brooks@example.com": {
        PROGRAM_NAME: datetime(2025, 9, 29, 10, 0),
        "Python Backend Engineering": datetime(2025, 10, 12, 16, 0),
    },
    "jamie.soto@example.com": {
        "React Frontend Mastery": datetime(2025, 9, 15, 9, 0),
        "Cybersecurity Basics": datetime(2025, 10, 14, 13, 45),
    },
    "quinn.alvarez@example.com": {
        PROGRAM_NAME: datetime(2025, 8, 4, 8, 0),
        "Cloud and DevOps Fundamentals": datetime(2025, 9, 5, 11, 30),
    },
    "avery.kim@example.com": {
        "Data Engineering Essentials": datetime(2025, 9, 18, 10, 0),
        "Mobile App Development": datetime(2025, 10, 6, 14, 0),
        "Cybersecurity Basics": datetime(2025, 10, 22, 9, 15),
    },
}

ENROLLMENTS: dict[str, list[str]] = {
    email: list(dates.keys()) for email, dates in ENROLLMENT_DATES.items()
}


def clear_all_data(session: Session) -> None:
    """Remove all rows in FK-safe order so seed starts from a clean slate."""
    session.execute(delete(LessonCompletion))
    session.execute(delete(Enrollment))
    session.execute(delete(Lesson))
    session.execute(delete(Module))
    session.execute(delete(Learner))
    session.execute(delete(Program))
    session.flush()


def _create_program(
    session: Session,
    *,
    name: str,
    description: str,
) -> Program:
    program = Program(name=name, description=description)
    session.add(program)
    session.flush()
    return program


def _create_modules_and_lessons(
    session: Session,
    program: Program,
    modules: list[tuple[str, list[str]]],
) -> list[Lesson]:
    lessons_in_order: list[Lesson] = []

    for module_position, (module_title, lesson_titles) in enumerate(modules, start=1):
        module = Module(
            program_id=program.id,
            title=module_title,
            position=module_position,
        )
        session.add(module)
        session.flush()

        for lesson_position, lesson_title in enumerate(lesson_titles, start=1):
            lesson = Lesson(
                module_id=module.id,
                title=lesson_title,
                position=lesson_position,
            )
            session.add(lesson)
            session.flush()
            lessons_in_order.append(lesson)

    return lessons_in_order


def seed_database(session: Session, *, reset: bool = True) -> dict[str, int]:
    """Seed fictional tech-program data.

    By default, clears existing rows first so re-running seed never leaves
    stale programs/learners behind.
    """
    if reset:
        clear_all_data(session)

    programs_by_name: dict[str, Program] = {}
    lessons_by_program: dict[str, list[Lesson]] = {}

    for program_spec in PROGRAMS:
        program = _create_program(
            session,
            name=program_spec["name"],
            description=program_spec["description"],
        )
        programs_by_name[program.name] = program
        lessons_by_program[program.name] = _create_modules_and_lessons(
            session,
            program,
            program_spec["modules"],
        )

    for name, email in LEARNERS:
        learner = Learner(name=name, email=email)
        session.add(learner)
        session.flush()

        for program_name in ENROLLMENTS[email]:
            program = programs_by_name[program_name]
            enrollment = Enrollment(
                learner_id=learner.id,
                program_id=program.id,
                enrolled_at=ENROLLMENT_DATES[email][program_name],
            )
            session.add(enrollment)
            session.flush()

            lessons = lessons_by_program[program_name]
            for lesson_index, completed_at in COMPLETION_PLANS[email].get(
                program_name, []
            ):
                record_lesson_completion(
                    session,
                    enrollment_id=enrollment.id,
                    lesson_id=lessons[lesson_index].id,
                    completed_at=completed_at,
                )

    session.commit()

    return {
        "programs": session.scalar(select(func.count()).select_from(Program)) or 0,
        "learners": session.scalar(select(func.count()).select_from(Learner)) or 0,
        "modules": session.scalar(select(func.count()).select_from(Module)) or 0,
        "lessons": session.scalar(select(func.count()).select_from(Lesson)) or 0,
        "enrollments": session.scalar(select(func.count()).select_from(Enrollment)) or 0,
        "lesson_completions": session.scalar(
            select(func.count()).select_from(LessonCompletion)
        )
        or 0,
    }
