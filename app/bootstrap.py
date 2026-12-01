"""Create the first staff login using the configured database."""

import argparse
import getpass

from sqlalchemy import select

from app.core.security import hash_password
from app.database.session import SessionLocal
from app.database.schema_maintenance import ensure_schema
from app.models.models import User


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--email", required=True)
    args = parser.parse_args()
    password = getpass.getpass("New administrator password (at least 12 characters): ")
    if len(password) < 12 or password != getpass.getpass("Confirm password: "):
        raise SystemExit("Passwords must match and contain at least 12 characters.")
    ensure_schema()
    with SessionLocal.begin() as db:
        if db.scalar(select(User.id).where(User.role == "ADMIN")):
            raise SystemExit("An administrator already exists.")
        db.add(
            User(
                email=args.email.strip(),
                password_hash=hash_password(password),
                role="ADMIN",
                is_active=True,
            )
        )
    print("Administrator created.")


if __name__ == "__main__":
    main()
