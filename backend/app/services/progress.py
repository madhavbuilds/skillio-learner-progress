from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Enrollment, Learner, LessonCompletion, Module, Program
from app.schemas import (
    LearnerProgress,
    LearnerSummary,
    ProgramSummary,
    WeeklyActivity,
)


class LearnerNotFoundError(Exception):
    """Raised when a learner id does not exist."""


class LearnerHasNoEnrollmentsError(Exception):
    """Raised when a learner exists but has no program enrollments."""


def _iso_week_monday(value: datetime) -> date:
    day = value.date()
    return day - timedelta(days=day.weekday())


def _progress_percent(completed: int, total: int) -> int:
    if total == 0:
        return 0
    return round(100 * completed / total)


def _count_completed_modules(
    modules: list[Module],
    completed_lesson_ids: set[int],
) -> int:
    completed_modules = 0
    for module in modules:
        lesson_ids = [lesson.id for lesson in module.lessons]
        if all(lesson_id in completed_lesson_ids for lesson_id in lesson_ids):
            completed_modules += 1
    return completed_modules


def _weekly_activity(completions: list[LessonCompletion]) -> list[WeeklyActivity]:
    buckets: dict[date, int] = defaultdict(int)
    for completion in completions:
        buckets[_iso_week_monday(completion.completed_at)] += 1

    return [
        WeeklyActivity(week_start=week_start, lessons_completed=count)
        for week_start, count in sorted(buckets.items())
    ]


def list_learners(session: Session) -> list[LearnerSummary]:
    learners = session.scalars(select(Learner).order_by(Learner.name, Learner.id)).all()
    return [LearnerSummary.model_validate(learner) for learner in learners]


def get_learner_progress(session: Session, learner_id: int) -> LearnerProgress:
    learner = session.get(Learner, learner_id)
    if learner is None:
        raise LearnerNotFoundError(f"Learner {learner_id} not found")

    enrollment = session.scalar(
        select(Enrollment)
        .where(Enrollment.learner_id == learner_id)
        .options(
            selectinload(Enrollment.program)
            .selectinload(Program.modules)
            .selectinload(Module.lessons),
            selectinload(Enrollment.completions),
        )
        .order_by(Enrollment.enrolled_at, Enrollment.id)
        .limit(1)
    )
    if enrollment is None:
        raise LearnerHasNoEnrollmentsError(
            f"Learner {learner_id} has no enrollments"
        )

    program = enrollment.program
    modules = sorted(program.modules, key=lambda module: module.position)
    lessons_total = sum(len(module.lessons) for module in modules)

    completions = list(enrollment.completions)
    completed_lesson_ids = {completion.lesson_id for completion in completions}
    lessons_completed = len(completed_lesson_ids)

    return LearnerProgress(
        learner=LearnerSummary.model_validate(learner),
        program=ProgramSummary.model_validate(program),
        lessons_completed=lessons_completed,
        lessons_total=lessons_total,
        progress_percent=_progress_percent(lessons_completed, lessons_total),
        modules_completed=_count_completed_modules(modules, completed_lesson_ids),
        modules_total=len(modules),
        last_activity_at=(
            max(completion.completed_at for completion in completions)
            if completions
            else None
        ),
        weekly_activity=_weekly_activity(completions),
    )
