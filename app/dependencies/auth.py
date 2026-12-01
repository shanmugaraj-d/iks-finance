from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
import os
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.database.session import get_db
from app.models.models import Client, Partner, User

load_dotenv()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
SECRET_KEY = os.getenv("JWT_SECRET")
ALGORITHM = "HS256"
if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET environment variable is not set")
VALID_ROLES = {ADMIN, PARTNER, CLIENT}


def _to_int(value):
    if value in (None, ""):
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        pass


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> dict:
    """
    Decode JWT token, verify it against the current user record, and return
    normalized RBAC claims for downstream authorization checks.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    else:
        user_id = _to_int(payload.get("user_id"))
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        user = db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_active:
            raise HTTPException(status_code=401, detail="Inactive or unknown user")
        role = (user.role or "").strip().upper()
        if role not in VALID_ROLES:
            raise HTTPException(status_code=403, detail="Invalid user role")
        if role == PARTNER:
            if not user.partner_id:
                raise HTTPException(
                    status_code=403, detail="Partner user is not linked to a partner"
                )
            partner = db.query(Partner).filter(Partner.id == user.partner_id).first()
            if not partner or not partner.is_active:
                raise HTTPException(
                    status_code=403, detail="Partner is inactive or unavailable"
                )
        if role == CLIENT:
            if not user.client_id:
                raise HTTPException(
                    status_code=403, detail="Client user is not linked to a client"
                )
            client = db.query(Client).filter(Client.id == user.client_id).first()
            if not client or not client.is_active:
                raise HTTPException(
                    status_code=403, detail="Client is inactive or unavailable"
                )
        return {
            "user_id": user.id,
            "role": role,
            "partner_id": user.partner_id,
            "client_id": user.client_id,
        }
