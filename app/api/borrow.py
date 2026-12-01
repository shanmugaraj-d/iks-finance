from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.services.borrow_service import borrow_amount
from app.constants.roles import ADMIN, PARTNER
from app.dependencies.roles import assert_account_access, require_roles
from app.schemas.borrow import (
    BorrowAmountRequest,
    BorrowAmountResponse,
    BorrowUpdateRequest,
)
from fastapi import HTTPException

router = APIRouter(prefix="/borrow", tags=["Borrow"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/create", response_model=BorrowAmountResponse)
def borrow_amount_route(
    data: BorrowAmountRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
):
    try:
        assert_account_access(db, current_user, data.acc_id, data.client_id)
        return borrow_amount(db, data)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
