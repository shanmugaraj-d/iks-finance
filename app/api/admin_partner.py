from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func

from app.database.session import SessionLocal
from app.models.models import Partner
from app.models.models import User
from app.models.models import Client
from app.models.models import CustomAccount
from app.models.models import DuePayment

from app.schemas.admin import PartnerCreateRequest
from app.utils.code_generator import generate_partner_code
from app.core.security import hash_password
from app.dependencies.roles import require_role


router = APIRouter(prefix="/admin", tags=["Admin"])


# ---------------- DB DEPENDENCY ----------------


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- CREATE PARTNER ----------------


@router.post("/partners/create")
def create_partner(
    data: PartnerCreateRequest,
    db: Session = Depends(get_db),
    admin=Depends(require_role("ADMIN")),
):

    # ---------- Validate Email ----------
    existing_email = db.query(User).filter(User.email == data.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already exists")

    # ---------- Validate Phone ----------
    existing_phone = db.query(Partner).filter(Partner.phone == data.phone).first()
    if existing_phone:
        raise HTTPException(status_code=400, detail="Partner phone already exists")

    try:
        # ---------- Create Partner ----------
        partner_code = generate_partner_code(db)

        partner = Partner(code=partner_code, name=data.name, phone=data.phone)

        db.add(partner)
        db.flush()  # ⭐ get partner.id safely

        # ---------- Create Login ----------
        user = User(
            email=data.email,
            password_hash=hash_password(data.password),
            role="PARTNER",
            partner_id=partner.id,
        )

        db.add(user)

        db.commit()
        db.refresh(partner)

        return {
            "message": "Partner created successfully",
            "partner_code": partner.code,
            "partner_id": partner.id,
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500, detail="Database error while creating partner"
        )


@router.get("/partners")
def list_partners(
    db: Session = Depends(get_db), user=Depends(require_role(["ADMIN", "PARTNER"]))
):
    query = db.query(Partner).filter(Partner.is_active == True)

    if user.get("role") == "PARTNER" and user.get("partner_id"):
        query = query.filter(Partner.id == int(user["partner_id"]))

    partners = query.order_by(Partner.name.asc()).all()

    return [
        {
            "id": partner.id,
            "code": partner.code,
            "name": partner.name,
            "phone": partner.phone,
        }
        for partner in partners
    ]


@router.get("/partners/summary")
def partner_summary(
    db: Session = Depends(get_db), _user=Depends(require_role("ADMIN"))
):
    partners = (
        db.query(Partner)
        .filter(Partner.is_active == True)
        .order_by(Partner.name.asc())
        .all()
    )

    result = []
    for partner in partners:
        client_count = (
            db.query(func.count(Client.id))
            .filter(Client.partner_id == partner.id, Client.is_active == True)
            .scalar()
            or 0
        )

        active_account_count = (
            db.query(func.count(CustomAccount.id))
            .join(Client, CustomAccount.client_id == Client.id)
            .filter(Client.partner_id == partner.id, CustomAccount.status == "active")
            .scalar()
            or 0
        )

        pending_due_amount = (
            db.query(func.coalesce(func.sum(DuePayment.due_amount), 0))
            .join(Client, DuePayment.client_id == Client.id)
            .filter(
                Client.partner_id == partner.id,
                DuePayment.status.in_(["pending", "overdue"]),
            )
            .scalar()
            or 0
        )

        result.append(
            {
                "partner_id": partner.id,
                "partner_code": partner.code,
                "partner_name": partner.name,
                "phone": partner.phone,
                "client_count": client_count,
                "active_account_count": active_account_count,
                "pending_due_amount": float(pending_due_amount),
            }
        )

    return result
