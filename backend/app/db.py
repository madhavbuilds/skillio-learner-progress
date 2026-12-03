from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DEFAULT_DB_PATH = DATA_DIR / "skillio.db"


class Base(DeclarativeBase):
    pass


def _sqlite_url(db_path: Path | str) -> str:
    path = Path(db_path)
    return f"sqlite:///{path}"


def create_db_engine(db_path: Path | str | None = None) -> Engine:
    """Create a SQLite engine with foreign-key enforcement enabled."""
    path = Path(db_path) if db_path is not None else DEFAULT_DB_PATH
    if path != Path(":memory:") and str(path) != ":memory:":
        path.parent.mkdir(parents=True, exist_ok=True)

    url = "sqlite:///:memory:" if str(path) == ":memory:" else _sqlite_url(path)
    engine = create_engine(url, connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def _enable_foreign_keys(dbapi_connection, connection_record) -> None:  # noqa: ARG001
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return engine


def create_session_factory(engine: Engine) -> sessionmaker[Session]:
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def init_db(engine: Engine) -> None:
    """Create all tables. Safe to call repeatedly."""
    # Import models so metadata is registered before create_all.
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


def get_engine(db_path: Path | str | None = None) -> Engine:
    return create_db_engine(db_path)


def get_session(engine: Engine | None = None) -> Generator[Session, None, None]:
    active_engine = engine or get_engine()
    SessionLocal = create_session_factory(active_engine)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
