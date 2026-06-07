import os

from dotenv import load_dotenv
from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

# SQLite by default for local dev.
# To switch to PostgreSQL, set this in your .env:
#   DATABASE_URL=postgresql://user:password@localhost:5432/finance_tracker
# and run: uv add psycopg2-binary
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./finance_tracker.db")

# SQLite needs connect_args; Postgres does not — handled via the check below
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith(
    "sqlite") else {}


engine = create_engine(DATABASE_URL, connect_args=connect_args)


@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
