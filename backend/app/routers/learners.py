from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.deps import get_db
from app.schemas import LearnerProgress, LearnerSummary
from app.services.progress import (
    LearnerHasNoEnrollmentsError,
    LearnerNotFoundError,
    get_learner_progress,
    list_learners,
)

router = APIRouter(prefix="/learners", tags=["learners"])


@router.get("", response_model=list[LearnerSummary])
def get_learners(db: Session = Depends(get_db)) -> list[LearnerSummary]:
    return list_learners(db)


@router.get("/{learner_id}/progress", response_model=LearnerProgress)
def get_progress(learner_id: int, db: Session = Depends(get_db)) -> LearnerProgress:
    try:
        return get_learner_progress(db, learner_id)
    except LearnerNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Learner not found",
        ) from exc
    except LearnerHasNoEnrollmentsError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Learner has no enrollments",
        ) from exc
