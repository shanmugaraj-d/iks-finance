from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from app.database.session import SessionLocal
from app.schemas.account import AccountCreateRequest
from app.services.account_service import create_account_with_emi
from app.dependencies.roles import assert_account_access, require_role
from app.models.models import DuePayment
from app.models.models import Client
from app.schemas.due import DueResponse

router = APIRouter(prefix="/accounts", tags=["Accounts"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/create")
def create_account(
    data: AccountCreateRequest,
    db: Session = Depends(get_db),
    user=Depends(require_role(["ADMIN", "PARTNER"])),
):
    try:
        client = db.query(Client).filter(Client.id == data.client_id).first()
        if not client:
            raise HTTPException(404, "Client not found")
        if user.get("role") == "PARTNER" and int(client.partner_id or 0) != int(
            user.get("partner_id") or 0
        ):
            raise HTTPException(
                403, "Partners can only create accounts for their own clients"
            )
        account = create_account_with_emi(
            db=db,
            client_id=data.client_id,
            category=data.category,
            principal_amount=data.principal_amount,
            roi=data.roi,
            start_date=data.start_date,
            partner_id=client.partner_id,
            tenure_months=data.tenure_months,
        )
        return {"account_id": account.id, "account_code": account.code}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, str(e))


@router.get("/{account_id}/dues", response_model=list[DueResponse])
def get_account_dues(
    account_id: int,
    db: Session = Depends(get_db),
    user=Depends(require_role(["CLIENT", "ADMIN", "PARTNER"])),
):
    assert_account_access(db, user, account_id)
    query = db.query(DuePayment).filter(DuePayment.account_id == account_id)
    if user["role"] == "CLIENT":
        query = query.filter(DuePayment.status != "paid")
    dues = query.order_by(DuePayment.due_date).all()
    return dues
