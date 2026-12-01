"""Copy an existing Finance SQLite database into empty PostgreSQL tables."""

import argparse
import sqlite3
from pathlib import Path

from sqlalchemy import create_engine, func, inspect, select, text

from app.database.base import Base
from app.database.session import engine
from app.database.schema_maintenance import ensure_schema
from app.onboarding import PendingAccount  # registers the intake table


def import_database(path: Path):
    if engine.dialect.name != "postgresql":
        raise ValueError("Set DATABASE_URL to the destination PostgreSQL database.")
    uri = path.resolve(strict=True).as_uri() + "?mode=ro"
    source = create_engine("sqlite://", creator=lambda: sqlite3.connect(uri, uri=True))
    counts = {}
    ensure_schema()
    with source.connect() as src, engine.begin() as dst:
        src.exec_driver_sql("BEGIN")
        if src.exec_driver_sql("PRAGMA foreign_key_check").first():
            raise ValueError("The SQLite database contains broken foreign keys.")
        inspector = inspect(src)
        available = set(inspector.get_table_names())
        unknown = available - set(Base.metadata.tables) - {"sqlite_sequence"}
        if unknown:
            raise ValueError("Unmapped source tables: " + ", ".join(sorted(unknown)))
        if not {"client", "users", "custom_account"} <= available:
            raise ValueError("The selected SQLite file is missing core Finance tables.")
        tables = Base.metadata.sorted_tables
        for table in tables:
            quoted = dst.dialect.identifier_preparer.format_table(table)
            dst.execute(text(f"LOCK TABLE {quoted} IN ACCESS EXCLUSIVE MODE"))
            if dst.execute(select(table).limit(1)).first():
                raise ValueError(
                    "Destination contains data. Use an empty PostgreSQL database."
                )
        for table in tables:
            if table.name not in available:
                continue
            existing = {c["name"] for c in inspector.get_columns(table.name)}
            if existing - set(table.c.keys()):
                raise ValueError(
                    f"Unmapped columns in {table.name}: {sorted(existing - set(table.c.keys()))}"
                )
            columns = [c for c in table.columns if c.name in existing]
            rows = src.execute(select(*columns)).mappings()
            deferred = []
            self_refs = [
                c.name
                for c in columns
                if any(f.column.table is table for f in c.foreign_keys)
            ]
            for batch in rows.partitions(250):
                values = [dict(row) for row in batch]
                for row in values:
                    for name in self_refs:
                        if row.get(name) is not None:
                            deferred.append((row["id"], name, row[name]))
                            row[name] = None
                dst.execute(table.insert(), values)
            for row_id, name, value in deferred:
                dst.execute(
                    table.update().where(table.c.id == row_id).values({name: value})
                )
            expected = src.scalar(select(func.count()).select_from(table))
            actual = dst.scalar(select(func.count()).select_from(table))
            if actual != expected:
                raise RuntimeError(f"Row count mismatch in {table.name}.")
            counts[table.name] = actual
        for table in tables:
            if "id" not in table.c:
                continue
            quoted = dst.dialect.identifier_preparer.format_table(table)
            dst.execute(
                text(
                    f"SELECT setval(pg_get_serial_sequence(:table, 'id'), coalesce(max(id), 1), max(id) IS NOT NULL) FROM {quoted}"
                ),
                {"table": quoted},
            )
    source.dispose()
    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sqlite_file", type=Path)
    args = parser.parse_args()
    for table_name, count in import_database(args.sqlite_file).items():
        print(f"{table_name}: {count} rows")
