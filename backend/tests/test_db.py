from __future__ import annotations

from datetime import datetime

import pytest
from sqlalchemy import inspect, select, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db import init_db
from app.models import Enrollment, Learner, Lesson, LessonCompletion, Module, Program
from app.seed import COMPLETION_PLANS, LEARNERS, PROGRAM_NAME, seed_database
from app.services.completions import CompletionValidationError, record_lesson_completion


EXPECTED_TABLES = {
    "programs",
    "learners",
    "modules",
    "lessons",
    "enrollments",
    "lesson_completions",
}


def test_tables_are_created(empty_engine: Engine) -> None:
    init_db(empty_engine)
    table_names = set(inspect(empty_engine).get_table_names())
    assert EXPECTED_TABLES.issubset(table_names)


def test_foreign_key_relationships_work(session: Session) -> None:
    program = Program(name="Demo Program", description="Demo")
    session.add(program)
    session.flush()

    module = Module(program_id=program.id, title="Module 1", position=1)
    session.add(module)
    session.flush()

    lesson = Lesson(module_id=module.id, title="Lesson 1", position=1)
    learner = Learner(name="Pat Example", email="pat@example.com")
    session.add_all([lesson, learner])
    session.flush()

    enrollment = Enrollment(
        learner_id=learner.id,
        program_id=program.id,
        enrolled_at=datetime(2025, 1, 1, 9, 0),
    )
    session.add(enrollment)
    session.flush()

    completion = LessonCompletion(
        enrollment_id=enrollment.id,
        lesson_id=lesson.id,
        completed_at=datetime(2025, 1, 2, 10, 0),
    )
    session.add(completion)
    session.commit()

    loaded = session.scalar(
        select(Enrollment).where(Enrollment.id == enrollment.id)
    )
    assert loaded is not None
    assert loaded.learner.email == "pat@example.com"
    assert loaded.program.name == "Demo Program"
    assert loaded.completions[0].lesson.title == "Lesson 1"
    assert loaded.completions[0].lesson.module.program_id == program.id


def test_duplicate_enrollment_is_prevented(session: Session) -> None:
    program = Program(name="Program A")
    learner = Learner(name="Pat Example", email="pat@example.com")
    session.add_all([program, learner])
    session.flush()

    session.add(
        Enrollment(
            learner_id=learner.id,
            program_id=program.id,
            enrolled_at=datetime(2025, 1, 1),
        )
    )
    session.commit()

    session.add(
        Enrollment(
            learner_id=learner.id,
            program_id=program.id,
            enrolled_at=datetime(2025, 1, 2),
        )
    )
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def test_duplicate_lesson_completion_is_prevented(session: Session) -> None:
    program = Program(name="Program A")
    session.add(program)
    session.flush()
    module = Module(program_id=program.id, title="M1", position=1)
    session.add(module)
    session.flush()
    lesson = Lesson(module_id=module.id, title="L1", position=1)
    learner = Learner(name="Pat Example", email="pat@example.com")
    session.add_all([lesson, learner])
    session.flush()
    enrollment = Enrollment(
        learner_id=learner.id,
        program_id=program.id,
        enrolled_at=datetime(2025, 1, 1),
    )
    session.add(enrollment)
    session.flush()

    session.add(
        LessonCompletion(
            enrollment_id=enrollment.id,
            lesson_id=lesson.id,
            completed_at=datetime(2025, 1, 2),
        )
    )
    session.commit()

    session.add(
        LessonCompletion(
            enrollment_id=enrollment.id,
            lesson_id=lesson.id,
            completed_at=datetime(2025, 1, 3),
        )
    )
    with pytest.raises(IntegrityError):
        session.commit()
    session.rollback()


def test_sqlite_foreign_keys_are_enforced(session: Session) -> None:
    enabled = session.scalar(text("PRAGMA foreign_keys"))
    assert enabled == 1

    with pytest.raises(IntegrityError):
        session.add(Module(program_id=999, title="Orphan", position=1))
        session.commit()
    session.rollback()


def test_seed_creates_at_least_ten_learners_and_seven_programs(session: Session) -> None:
    counts = seed_database(session)
    assert counts["learners"] >= 10
    assert counts["programs"] >= 7
    assert len(LEARNERS) >= 10


def test_seed_enrollment_dates_are_not_all_the_same(session: Session) -> None:
    seed_database(session)
    dates = session.scalars(select(Enrollment.enrolled_at)).all()
    assert len(dates) >= 10
    assert len(set(dates)) > 1


def test_seed_is_idempotent(session: Session) -> None:
    first = seed_database(session)
    second = seed_database(session)
    assert first == second
    assert second["learners"] == len(LEARNERS)
    assert second["programs"] >= 7


def test_seed_learners_have_expected_completion_states(session: Session) -> None:
    seed_database(session)

    program = session.scalar(select(Program).where(Program.name == PROGRAM_NAME))
    assert program is not None
    lesson_ids = session.scalars(
        select(Lesson.id)
        .join(Module)
        .where(Module.program_id == program.id)
        .order_by(Module.position, Lesson.position)
    ).all()
    total = len(lesson_ids)
    assert total > 0

    by_email: dict[str, int] = {}
    for email, plans in COMPLETION_PLANS.items():
        if PROGRAM_NAME not in plans:
            continue
        learner = session.scalar(select(Learner).where(Learner.email == email))
        assert learner is not None
        enrollment = session.scalar(
            select(Enrollment).where(
                Enrollment.learner_id == learner.id,
                Enrollment.program_id == program.id,
            )
        )
        assert enrollment is not None
        by_email[email] = len(enrollment.completions)

    assert by_email["alex.rivera@example.com"] == 0
    assert 0 < by_email["jordan.lee@example.com"] < total
    assert by_email["sam.okonkwo@example.com"] < total
    assert by_email["sam.okonkwo@example.com"] > by_email["jordan.lee@example.com"]
    assert by_email["riley.chen@example.com"] == total
    assert 0 < by_email["casey.nguyen@example.com"] < total
    assert by_email["casey.nguyen@example.com"] != by_email["jordan.lee@example.com"]
    assert 0 < by_email["morgan.patel@example.com"] < total
    assert 0 < by_email["taylor.brooks@example.com"] < total
    assert by_email["quinn.alvarez@example.com"] == total


def test_completion_cannot_reference_lesson_from_another_program(
    session: Session,
) -> None:
    program_a = Program(name="Program A")
    program_b = Program(name="Program B")
    session.add_all([program_a, program_b])
    session.flush()

    module_b = Module(program_id=program_b.id, title="Other Module", position=1)
    session.add(module_b)
    session.flush()
    foreign_lesson = Lesson(module_id=module_b.id, title="Foreign Lesson", position=1)
    learner = Learner(name="Pat Example", email="pat@example.com")
    session.add_all([foreign_lesson, learner])
    session.flush()

    enrollment = Enrollment(
        learner_id=learner.id,
        program_id=program_a.id,
        enrolled_at=datetime(2025, 1, 1),
    )
    session.add(enrollment)
    session.flush()

    with pytest.raises(CompletionValidationError, match="does not belong"):
        record_lesson_completion(
            session,
            enrollment_id=enrollment.id,
            lesson_id=foreign_lesson.id,
            completed_at=datetime(2025, 1, 2),
        )
