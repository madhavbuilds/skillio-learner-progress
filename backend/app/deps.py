from __future__ import annotations

from collections.abc import Generator

from sqlalchemy.orm import Session, sessionmaker

from app.db import DEFAULT_DB_PATH, create_db_engine, create_session_factory

_session_factory: sessionmaker[Session] | None = None


def _get_session_factory() -> sessionmaker[Session]:
    """Lazily create the app session factory against the default SQLite file."""
    global _session_factory
    if _session_factory is None:
        engine = create_db_engine(DEFAULT_DB_PATH)
        _session_factory = create_session_factory(engine)
    return _session_factory


def get_db() -> Generator[Session, None, None]:
    """Yield a request-scoped SQLAlchemy session."""
    session = _get_session_factory()()
    try:
        yield session
    finally:
        session.close()
