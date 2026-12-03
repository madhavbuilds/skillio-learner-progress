from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Enrollment, Learner, LessonCompletion, Module, Program
from app.schemas import (
    LearnerProgress,
    LearnerSummary,
    ModuleProgress,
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


def _module_rows(
    modules: list[Module],
    completed_lesson_ids: set[int],
) -> list[ModuleProgress]:
    rows: list[ModuleProgress] = []
    for module in modules:
        lesson_ids = [lesson.id for lesson in module.lessons]
        lessons_total = len(lesson_ids)
        lessons_completed = sum(
            1 for lesson_id in lesson_ids if lesson_id in completed_lesson_ids
        )
        # An empty module has no remaining lessons, so it counts as complete.
        completed = lessons_completed == lessons_total
        if completed and lessons_total == 0:
            progress_percent = 100
        else:
            progress_percent = _progress_percent(lessons_completed, lessons_total)
        rows.append(
            ModuleProgress(
                id=module.id,
                title=module.title,
                position=module.position,
                lessons_completed=lessons_completed,
                lessons_total=lessons_total,
                progress_percent=progress_percent,
                completed=completed,
            )
        )
    return rows


def _weekly_activity(completions: list[LessonCompletion]) -> list[WeeklyActivity]:
    buckets: dict[date, int] = defaultdict(int)
    for completion in completions:
        buckets[_iso_week_monday(completion.completed_at)] += 1
    if not buckets:
        return []

    # Include quiet weeks between the first and last activity so the chart
    # shows gaps honestly instead of placing distant weeks side by side.
    weeks: list[WeeklyActivity] = []
    week_start = min(buckets)
    last_week = max(buckets)
    while week_start <= last_week:
        weeks.append(
            WeeklyActivity(
                week_start=week_start,
                lessons_completed=buckets.get(week_start, 0),
            )
        )
        week_start += timedelta(weeks=1)
    return weeks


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
    modules = program.modules  # ordered by position via the relationship
    lessons_total = sum(len(module.lessons) for module in modules)

    completions = list(enrollment.completions)
    completed_lesson_ids = {completion.lesson_id for completion in completions}
    lessons_completed = len(completed_lesson_ids)
    module_rows = _module_rows(modules, completed_lesson_ids)

    return LearnerProgress(
        learner=LearnerSummary.model_validate(learner),
        program=ProgramSummary.model_validate(program),
        lessons_completed=lessons_completed,
        lessons_total=lessons_total,
        progress_percent=_progress_percent(lessons_completed, lessons_total),
        modules_completed=sum(1 for row in module_rows if row.completed),
        modules_total=len(module_rows),
        last_activity_at=(
            max(completion.completed_at for completion in completions)
            if completions
            else None
        ),
        weekly_activity=_weekly_activity(completions),
        modules=module_rows,
    )
