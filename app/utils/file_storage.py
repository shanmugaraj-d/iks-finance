import base64
import binascii
from pathlib import Path
import logging
from sqlalchemy import event
from sqlalchemy.orm import Session
from uuid import uuid4

from fastapi import HTTPException
from app.database.session import DATA_DIR

UPLOAD_ROOT = DATA_DIR / "uploads"
FILE_TYPES = (
    (b"%PDF-", ".pdf"),
    (b"\xff\xd8\xff", ".jpg"),
    (b"\x89PNG\r\n\x1a\n", ".png"),
)


@event.listens_for(Session, "after_commit")
def keep_committed_uploads(db):
    db.info.pop("new_uploads", None)


@event.listens_for(Session, "after_transaction_end")
def remove_uncommitted_uploads(db, transaction):
    if transaction.parent is None:
        for path in db.info.pop("new_uploads", []):
            try:
                path.unlink(missing_ok=True)
            except OSError:
                logging.getLogger(__name__).exception(
                    "Could not clean up an uncommitted upload"
                )


def save_data_url(db: Session, data_url: str, file_name: str, folder: str) -> str:
    if not data_url:
        return ""
    encoded = data_url.split(",", 1)[-1]
    limit = (5 if folder.endswith("/photos") else 10) * 1024 * 1024
    if len(encoded) > ((limit + 2) // 3) * 4:
        raise HTTPException(422, "File exceeds the upload size limit")
    try:
        content = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(422, "Invalid file encoding")
    suffix = next(
        (ext for signature, ext in FILE_TYPES if content.startswith(signature)), None
    )
    if (
        not suffix
        or (folder.endswith("/photos") and suffix == ".pdf")
        or len(content) > limit
    ):
        raise HTTPException(422, "Invalid upload type or size")
    directory = (UPLOAD_ROOT / folder).resolve()
    if not directory.is_relative_to(UPLOAD_ROOT.resolve()):
        raise HTTPException(422, "Invalid upload location")
    directory.mkdir(exist_ok=True, parents=True)
    target = directory / (uuid4().hex + suffix)
    db.info.setdefault("new_uploads", []).append(target)
    target.write_bytes(content)
    return "/uploads/" + target.relative_to(UPLOAD_ROOT).as_posix()
