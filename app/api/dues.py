from os import stat

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.constants.roles import ADMIN
from app.database.session import SessionLocal
from app.dependencies.roles import require_role, require_roles
from app.services.due_generation_service import (
    generate_finance_vatti_dues,
    generate_shipfund_dues,
)

router = APIRouter(prefix="/dues", tags=["Dues"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------
# VIEW DUES (ROLE BASED)
# --------------------------------------------------


@router.get("/")
def get_dues(
    user=Depends(require_role(["CLIENT", "PARTNER", "ADMIN"])),
    db: Session = Depends(get_db),
):

    # ---------------- CLIENT ----------------
    if user["role"] == "CLIENT":
        dues = db.execute(
            text("""
                SELECT *
                FROM due_payment
                WHERE client_id = :client_id
                AND status IN ('pending','overdue')
                ORDER BY due_date
            """),
            {"client_id": user["client_id"]},
        ).fetchall()

    # ---------------- PARTNER ----------------
    elif user["role"] == "PARTNER":
        dues = db.execute(
            text("""
                SELECT dp.*
                FROM due_payment dp
                JOIN client c ON dp.client_id = c.id
                WHERE c.partner_id = :partner_id
                ORDER BY dp.due_date
            """),
            {"partner_id": user["partner_id"]},
        ).fetchall()

    # ---------------- ADMIN ----------------
    else:
        dues = db.execute(
            text("""
                SELECT *
                FROM due_payment
                ORDER BY due_date
            """)
        ).fetchall()

    return [dict(row._mapping) for row in dues]


# --------------------------------------------------
# AUTO UPDATE OVERDUE (Manual Trigger For Now)
# --------------------------------------------------


@router.post("/mark-overdue")
def mark_overdue(user=Depends(require_role(["ADMIN"])), db: Session = Depends(get_db)):

    db.execute(
        text("""
            UPDATE due_payment
            SET status = 'overdue'
            WHERE status = 'pending'
            AND due_date < CURRENT_DATE
        """)
    )

    db.commit()

    return {"message": "Overdue dues updated"}


# above overdue can be done in db level using pg_cron scheduler


# =========================================================
# GENERATE FINANCE / LOAN DUES
# =========================================================
@router.post("/generate-finance")
def generate_finance_dues_route(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN])),
):
    print("dues finance")
    try:
        return generate_finance_vatti_dues(db)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=stat.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate finance dues: {str(e)}",
        )


# =========================================================
# GENERATE SHIPFUND / CHITFUND DUES
# =========================================================
@router.post("/generate-shipfund")
def generate_shipfund_dues_route(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN])),
):
    try:
        return generate_shipfund_dues(db)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=stat.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate shipfund dues: {str(e)}",
        )
