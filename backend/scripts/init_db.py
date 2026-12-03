"""Create SQLite tables for local development."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.db import DEFAULT_DB_PATH, create_db_engine, init_db


def main() -> None:
    engine = create_db_engine(DEFAULT_DB_PATH)
    init_db(engine)
    print(f"Database initialized at {DEFAULT_DB_PATH}")


if __name__ == "__main__":
    main()
