import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import NullPool

load_dotenv()
DATA_DIR = Path(os.environ.get("DATA_DIR", "var")).resolve()
DATA_DIR.mkdir(parents=True, exist_ok=True)
PRODUCTION = os.environ.get("APP_ENV", "local").lower() == "production"
database_url = os.getenv("DATABASE_URL_SESSION_POOLER") or os.getenv("DATABASE_URL")
if PRODUCTION and not database_url:
    raise RuntimeError("Configure DATABASE_URL for the production database.")
url = make_url(database_url or f"sqlite:///{(DATA_DIR / 'finance.db').as_posix()}")
if url.drivername == "postgres":
    url = url.set(drivername="postgresql+psycopg2")
IS_SQLITE = url.get_backend_name() == "sqlite"
if PRODUCTION and url.get_backend_name() != "postgresql":
    raise RuntimeError("Production requires PostgreSQL.")
if IS_SQLITE:
    engine = create_engine(
        url, connect_args={"check_same_thread": False, "timeout": 30}
    )

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, _):
        connection.execute("PRAGMA foreign_keys=ON")
else:
    engine = create_engine(
        url, pool_pre_ping=True, poolclass=NullPool, hide_parameters=True
    )

SessionLocal = sessionmaker(bind=engine, autoflush=False)


def get_db():
    with SessionLocal() as session:
        yield session
