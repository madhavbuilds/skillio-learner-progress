from __future__ import annotations

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class LearnerSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class ProgramSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str


class WeeklyActivity(BaseModel):
    week_start: date
    lessons_completed: int


class ModuleProgress(BaseModel):
    id: int
    title: str
    position: int
    lessons_completed: int
    lessons_total: int
    progress_percent: int
    completed: bool


class LearnerProgress(BaseModel):
    learner: LearnerSummary
    program: ProgramSummary
    lessons_completed: int
    lessons_total: int
    progress_percent: int
    modules_completed: int
    modules_total: int
    last_activity_at: datetime | None
    weekly_activity: list[WeeklyActivity]
    modules: list[ModuleProgress]
