from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
import logging
from app.database.session import SessionLocal
from app.core.security import hash_password, verify_password
from app.core.jwt import create_token
from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.dependencies.roles import require_role
from app.models.models import User
from app.models.models import Partner
from app.models.models import Client
from app.schemas.auth import ChangePasswordRequest

router = APIRouter(prefix="/auth", tags=["Auth"])
logger = logging.getLogger(__name__)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)
):
    invalid_credentials = HTTPException(status_code=401, detail="Invalid credentials")
    identifier = (form_data.username or "").strip()
    password = form_data.password or ""
    if not identifier or not password:
        raise invalid_credentials
    try:
        if identifier.isdigit():
            user = db.query(User).filter(User.mobile == identifier).first()
        else:
            user = db.query(User).filter(User.email == identifier).first()
        if not user or not user.password_hash or (not user.is_active):
            raise invalid_credentials
        elif not verify_password(password, user.password_hash):
            raise invalid_credentials
    except HTTPException:
        raise
    except Exception:
        logger.exception("Login verification failed due to unexpected error")
        raise invalid_credentials
    role = (user.role or "").strip().upper()
    if role not in {ADMIN, PARTNER, CLIENT}:
        raise HTTPException(status_code=403, detail="Invalid user role")
    if role == PARTNER and (not user.partner_id):
        raise HTTPException(
            status_code=403, detail="Partner user is not linked to a partner"
        )
    if role == CLIENT and (not user.client_id):
        raise HTTPException(
            status_code=403, detail="Client user is not linked to a client"
        )
    if role == PARTNER:
        partner = db.query(Partner).filter(Partner.id == user.partner_id).first()
        if not partner or not partner.is_active:
            raise HTTPException(
                status_code=403, detail="Partner is inactive or unavailable"
            )
    if role == CLIENT:
        client = db.query(Client).filter(Client.id == user.client_id).first()
        if not client or not client.is_active:
            raise HTTPException(
                status_code=403, detail="Client is inactive or unavailable"
            )
    token = create_token(
        {
            "user_id": str(user.id),
            "role": role,
            "partner_id": str(user.partner_id) if user.partner_id else None,
            "client_id": str(user.client_id) if user.client_id else None,
        }
    )
    return {"access_token": token, "token_type": "bearer", "role": role}


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "PARTNER", "CLIENT"])),
):
    user = db.query(User).filter(User.id == int(current_user["user_id"])).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )
    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password",
        )
    user.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


@router.get("/me")
def me(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "PARTNER", "CLIENT"])),
):
    user = db.query(User).filter(User.id == int(current_user["user_id"])).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )
    display_name = user.email or user.mobile or "User"
    if user.role == "PARTNER" and user.partner_id:
        partner = db.query(Partner).filter(Partner.id == user.partner_id).first()
        if partner and partner.name:
            display_name = partner.name
    elif user.role == "CLIENT" and user.client_id:
        client = db.query(Client).filter(Client.id == user.client_id).first()
        if client and client.name:
            display_name = client.name
    username = user.email or user.mobile or ""
    return {
        "id": user.id,
        "name": display_name,
        "username": username,
        "role": user.role,
        "partner_id": user.partner_id,
        "client_id": user.client_id,
    }


@router.get("/admin-test")
def admin_test(user=Depends(require_role("ADMIN"))):
    return {"msg": "admin ok"}


@router.get("/partner-test")
def partner_test(user=Depends(require_role("PARTNER"))):
    return {"msg": "partner ok"}


@router.get("/client-test")
def client_test(user=Depends(require_role("CLIENT"))):
    return {"msg": "client ok"}
