"""Initialize tables and seed fictional learner progress data."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.db import DEFAULT_DB_PATH, create_db_engine, create_session_factory, init_db
from app.seed import seed_database


def main() -> None:
    engine = create_db_engine(DEFAULT_DB_PATH)
    init_db(engine)
    SessionLocal = create_session_factory(engine)

    with SessionLocal() as session:
        # reset=True clears old rows first so removed programs do not linger
        counts = seed_database(session, reset=True)

    print(f"Database cleaned and seeded at {DEFAULT_DB_PATH}")
    for table_name, count in counts.items():
        print(f"  {table_name}: {count}")


if __name__ == "__main__":
    main()
