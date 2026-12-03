from __future__ import annotations

from collections.abc import Generator

from sqlalchemy.orm import Session

from app.db import DEFAULT_DB_PATH, create_db_engine, create_session_factory

_engine = create_db_engine(DEFAULT_DB_PATH)
_SessionLocal = create_session_factory(_engine)


def get_db() -> Generator[Session, None, None]:
    session = _SessionLocal()
    try:
        yield session
    finally:
        session.close()
