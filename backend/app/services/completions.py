from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Enrollment, Lesson, LessonCompletion


class CompletionValidationError(ValueError):
    """Raised when a completion violates domain rules."""


def lesson_belongs_to_enrollment_program(
    session: Session,
    *,
    enrollment_id: int,
    lesson_id: int,
) -> bool:
    enrollment = session.get(Enrollment, enrollment_id)
    if enrollment is None:
        raise CompletionValidationError(f"Enrollment {enrollment_id} does not exist")

    lesson = session.scalar(
        select(Lesson)
        .options(joinedload(Lesson.module))
        .where(Lesson.id == lesson_id)
    )
    if lesson is None:
        raise CompletionValidationError(f"Lesson {lesson_id} does not exist")

    return lesson.module.program_id == enrollment.program_id


def record_lesson_completion(
    session: Session,
    *,
    enrollment_id: int,
    lesson_id: int,
    completed_at: datetime,
) -> LessonCompletion:
    """Create a completion after validating lesson/program alignment.

    Cross-program completions cannot be expressed as a simple foreign key in
    SQLite, so this service-layer check is the enforcement point.
    """
    if not lesson_belongs_to_enrollment_program(
        session,
        enrollment_id=enrollment_id,
        lesson_id=lesson_id,
    ):
        raise CompletionValidationError(
            "Lesson does not belong to the enrolled program"
        )

    completion = LessonCompletion(
        enrollment_id=enrollment_id,
        lesson_id=lesson_id,
        completed_at=completed_at,
    )
    session.add(completion)
    session.flush()
    return completion
