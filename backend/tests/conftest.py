from __future__ import annotations

from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.db import create_db_engine, create_session_factory, init_db
from app.deps import get_db
from app.main import app


@pytest.fixture()
def engine(tmp_path: Path) -> Engine:
    """Isolated temporary SQLite database for each test."""
    db_path = tmp_path / "test.db"
    engine = create_db_engine(db_path)
    init_db(engine)
    return engine


@pytest.fixture()
def session(engine: Engine) -> Generator[Session, None, None]:
    SessionLocal = create_session_factory(engine)
    with SessionLocal() as session:
        yield session


@pytest.fixture()
def empty_engine(tmp_path: Path) -> Engine:
    """Engine pointing at a temp DB without calling init_db."""
    return create_db_engine(tmp_path / "empty.db")


@pytest.fixture()
def client(engine: Engine) -> Generator[TestClient, None, None]:
    SessionLocal = create_session_factory(engine)

    def _override_get_db() -> Generator[Session, None, None]:
        session = SessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
