from __future__ import annotations

from datetime import datetime

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Enrollment, Learner, Lesson, Module, Program
from app.services.completions import record_lesson_completion


def _build_program(session: Session) -> Program:
    """Create a small program: 2 modules, 3 lessons."""
    program = Program(name="Test Program", description="Fixture program")
    session.add(program)
    session.flush()

    module_one = Module(program_id=program.id, title="Module One", position=1)
    module_two = Module(program_id=program.id, title="Module Two", position=2)
    session.add_all([module_one, module_two])
    session.flush()

    session.add_all(
        [
            Lesson(module_id=module_one.id, title="Lesson A", position=1),
            Lesson(module_id=module_one.id, title="Lesson B", position=2),
            Lesson(module_id=module_two.id, title="Lesson C", position=1),
        ]
    )
    session.commit()
    session.refresh(program)
    return program


def _add_learner(session: Session, name: str, email: str) -> Learner:
    learner = Learner(name=name, email=email)
    session.add(learner)
    session.commit()
    session.refresh(learner)
    return learner


def _enroll(
    session: Session,
    *,
    learner: Learner,
    program: Program,
    enrolled_at: datetime,
) -> Enrollment:
    enrollment = Enrollment(
        learner_id=learner.id,
        program_id=program.id,
        enrolled_at=enrolled_at,
    )
    session.add(enrollment)
    session.commit()
    session.refresh(enrollment)
    return enrollment


def _lessons_for_program(session: Session, program_id: int) -> list[Lesson]:
    return list(
        session.scalars(
            select(Lesson)
            .join(Module)
            .where(Module.program_id == program_id)
            .order_by(Module.position, Lesson.position)
        ).all()
    )


def test_list_learners_returns_id_and_name_sorted(
    client: TestClient,
    session: Session,
) -> None:
    _add_learner(session, "Zoe Adams", "zoe@example.com")
    _add_learner(session, "Alex Rivera", "alex@example.com")
    _add_learner(session, "Alex Brown", "alex.b@example.com")

    response = client.get("/api/learners")
    assert response.status_code == 200
    payload = response.json()

    assert [item["name"] for item in payload] == [
        "Alex Brown",
        "Alex Rivera",
        "Zoe Adams",
    ]
    assert all(set(item.keys()) == {"id", "name"} for item in payload)


def test_progress_for_valid_learner(client: TestClient, session: Session) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Jordan Lee", "jordan@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 9, 1, 9, 0),
    )
    lessons = _lessons_for_program(session, program.id)
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[0].id,
        completed_at=datetime(2025, 9, 8, 10, 0),
    )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    payload = response.json()

    assert payload["learner"] == {"id": learner.id, "name": "Jordan Lee"}
    assert payload["program"] == {"id": program.id, "name": "Test Program"}
    assert payload["lessons_completed"] == 1
    assert payload["lessons_total"] == 3
    assert payload["progress_percent"] == 33
    assert payload["modules_completed"] == 0
    assert payload["modules_total"] == 2
    assert payload["last_activity_at"] is not None
    assert len(payload["weekly_activity"]) == 1
    assert payload["modules"][0]["title"] == "Module One"
    assert payload["modules"][0]["lessons_completed"] == 1
    assert payload["modules"][0]["lessons_total"] == 2
    assert payload["modules"][0]["progress_percent"] == 50
    assert payload["modules"][0]["completed"] is False
    assert payload["modules"][1]["completed"] is False


def test_unknown_learner_returns_404(client: TestClient) -> None:
    response = client.get("/api/learners/9999/progress")
    assert response.status_code == 404
    assert response.json() == {"detail": "Learner not found"}


def test_zero_progress(client: TestClient, session: Session) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Alex Rivera", "alex@example.com")
    _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 10, 1, 9, 0),
    )

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    payload = response.json()

    assert payload["lessons_completed"] == 0
    assert payload["lessons_total"] == 3
    assert payload["progress_percent"] == 0
    assert payload["modules_completed"] == 0
    assert payload["last_activity_at"] is None
    assert payload["weekly_activity"] == []


def test_complete_progress(client: TestClient, session: Session) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Riley Chen", "riley@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 8, 1, 9, 0),
    )
    lessons = _lessons_for_program(session, program.id)
    for index, lesson in enumerate(lessons):
        record_lesson_completion(
            session,
            enrollment_id=enrollment.id,
            lesson_id=lesson.id,
            completed_at=datetime(2025, 8, 4 + index, 10, 0),
        )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    payload = response.json()

    assert payload["lessons_completed"] == 3
    assert payload["lessons_total"] == 3
    assert payload["progress_percent"] == 100
    assert payload["modules_completed"] == 2
    assert payload["modules_total"] == 2


def test_module_completion_requires_all_lessons(
    client: TestClient,
    session: Session,
) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Casey Nguyen", "casey@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 8, 18, 11, 0),
    )
    lessons = _lessons_for_program(session, program.id)

    # Only one lesson from module one — that module stays incomplete.
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[0].id,
        completed_at=datetime(2025, 9, 8, 10, 0),
    )
    # Complete the single-lesson module two.
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[2].id,
        completed_at=datetime(2025, 9, 10, 11, 0),
    )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    payload = response.json()

    assert payload["lessons_completed"] == 2
    assert payload["modules_completed"] == 1
    assert payload["modules_total"] == 2


def test_weekly_activity_buckets_by_iso_week(
    client: TestClient,
    session: Session,
) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Sam Okonkwo", "sam@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 9, 1, 8, 30),
    )
    lessons = _lessons_for_program(session, program.id)

    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[0].id,
        completed_at=datetime(2025, 9, 8, 10, 0),
    )
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[1].id,
        completed_at=datetime(2025, 9, 10, 11, 0),
    )
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[2].id,
        completed_at=datetime(2025, 9, 17, 9, 0),
    )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    assert response.json()["weekly_activity"] == [
        {"week_start": "2025-09-08", "lessons_completed": 2},
        {"week_start": "2025-09-15", "lessons_completed": 1},
    ]


def test_weekly_activity_includes_quiet_weeks_between_activity(
    client: TestClient,
    session: Session,
) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Casey Nguyen", "casey@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 9, 1, 8, 30),
    )
    lessons = _lessons_for_program(session, program.id)

    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[0].id,
        completed_at=datetime(2025, 9, 9, 10, 0),
    )
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[1].id,
        completed_at=datetime(2025, 9, 30, 11, 0),
    )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.json()["weekly_activity"] == [
        {"week_start": "2025-09-08", "lessons_completed": 1},
        {"week_start": "2025-09-15", "lessons_completed": 0},
        {"week_start": "2025-09-22", "lessons_completed": 0},
        {"week_start": "2025-09-29", "lessons_completed": 1},
    ]


def test_last_activity_is_latest_completion(
    client: TestClient,
    session: Session,
) -> None:
    program = _build_program(session)
    learner = _add_learner(session, "Morgan Patel", "morgan@example.com")
    enrollment = _enroll(
        session,
        learner=learner,
        program=program,
        enrolled_at=datetime(2025, 8, 25, 9, 30),
    )
    lessons = _lessons_for_program(session, program.id)

    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[0].id,
        completed_at=datetime(2025, 9, 1, 9, 0),
    )
    record_lesson_completion(
        session,
        enrollment_id=enrollment.id,
        lesson_id=lessons[1].id,
        completed_at=datetime(2025, 9, 12, 15, 30),
    )
    session.commit()

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    assert response.json()["last_activity_at"] == "2025-09-12T15:30:00"


def test_progress_uses_earliest_enrollment(
    client: TestClient,
    session: Session,
) -> None:
    early_program = Program(name="Early Program")
    later_program = Program(name="Later Program")
    session.add_all([early_program, later_program])
    session.flush()

    early_module = Module(program_id=early_program.id, title="Early M", position=1)
    later_module = Module(program_id=later_program.id, title="Later M", position=1)
    session.add_all([early_module, later_module])
    session.flush()
    session.add_all(
        [
            Lesson(module_id=early_module.id, title="Early L", position=1),
            Lesson(module_id=later_module.id, title="Later L", position=1),
        ]
    )

    learner = _add_learner(session, "Quinn Alvarez", "quinn@example.com")
    _enroll(
        session,
        learner=learner,
        program=later_program,
        enrolled_at=datetime(2025, 10, 1, 9, 0),
    )
    _enroll(
        session,
        learner=learner,
        program=early_program,
        enrolled_at=datetime(2025, 8, 1, 9, 0),
    )

    response = client.get(f"/api/learners/{learner.id}/progress")
    assert response.status_code == 200
    assert response.json()["program"]["name"] == "Early Program"
