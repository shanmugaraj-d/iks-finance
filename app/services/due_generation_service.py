from datetime import date
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import extract

from app.models.models import Client, DuePayment, CustomAccount, BorrowAmount, Partner


# =========================================================
# FINANCE / LOAN DUES
# =========================================================
def generate_finance_vatti_dues(db: Session):
    today = date.today()
    month, year = today.month, today.year
    due_date = date(today.year, today.month, 1)
    default_date = date(2025, 7, 5)

    created_count = 0

    clients = db.query(Client).all()

    for client in clients:
        accounts = (
            db.query(CustomAccount).filter(CustomAccount.client_id == client.id).all()
        )

        for acc in accounts:
            # Only active finance/loan accounts
            if acc.status != "active" or acc.category not in ["finance", "loan"]:
                continue

            # Safety check for missing start_date
            if not acc.start_date:
                continue

            # Skip if due already exists for this month
            exists = (
                db.query(DuePayment)
                .filter(
                    DuePayment.client_id == client.id,
                    DuePayment.account_id == acc.id,
                    extract("month", DuePayment.due_date) == month,
                    extract("year", DuePayment.due_date) == year,
                )
                .first()
            )

            if exists:
                continue

            # Skip first month finance due
            if (
                acc.category == "finance"
                and today.year == acc.start_date.year
                and today.month == acc.start_date.month
            ):
                continue

            # Monthly base for finance only
            monthly_base = (
                acc.principal_amount / Decimal("10")
                if acc.category == "finance"
                else Decimal("0")
            )

            # ROI Calculation
            if acc.start_date >= default_date:
                if acc.category == "finance":
                    roi = (acc.roi / Decimal("100")) * acc.principal_amount
                else:
                    roi = (acc.roi / Decimal("100")) * acc.balance
            else:
                if acc.category == "finance":
                    mon = (
                        abs(
                            (today.year - acc.start_date.year) * 12
                            + today.month
                            - acc.start_date.month
                        )
                        - 1
                    )

                    if mon > 9:
                        continue

                    roi_calc = acc.principal_amount - (
                        Decimal(mon) * (acc.principal_amount / Decimal("10"))
                    )
                    roi = (acc.roi / Decimal("100")) * roi_calc
                else:
                    roi = (acc.roi / Decimal("100")) * acc.balance

            # Update partner outstanding balance
            partner = db.query(Partner).filter(Partner.id == client.partner_id).first()

            if partner:
                partner.outstanding_balance = (
                    (partner.outstanding_balance or Decimal("0")) + monthly_base + roi
                )

            print(client.name, monthly_base)

            due = DuePayment(
                client_id=client.id,
                account_id=acc.id,
                due_amount=monthly_base,
                roi=roi,
                due_date=due_date,
                status="pending",
                paid_amount=Decimal("0"),
            )

            db.add(due)
            created_count += 1

    print(f"Finance/Loan dues created: {created_count}")
    db.commit()

    return {
        "message": "Finance / Loan due generation completed successfully",
        "created_count": created_count,
    }


# =========================================================
# CHITFUND / SHIPFUND DUES
# =========================================================
def generate_shipfund_dues(db: Session):
    today = date.today()
    month, year = today.month, today.year
    due_date = date(today.year, today.month, 1)

    created_count = 0

    clients = db.query(Client).all()

    for client in clients:
        accounts = (
            db.query(CustomAccount)
            .filter(
                CustomAccount.client_id == client.id,
                CustomAccount.category == "chitfund",
            )
            .all()
        )

        for acc in accounts:
            # Only active accounts
            if acc.status != "active":
                continue

            # Safety check for missing start_date
            if not acc.start_date:
                continue

            # Skip if due already exists for this month
            exists = (
                db.query(DuePayment)
                .filter(
                    DuePayment.client_id == client.id,
                    DuePayment.account_id == acc.id,
                    extract("month", DuePayment.due_date) == month,
                    extract("year", DuePayment.due_date) == year,
                )
                .first()
            )

            if exists:
                continue

            # Get latest borrow record
            borrow = (
                db.query(BorrowAmount)
                .filter(BorrowAmount.account_id == acc.id)
                .order_by(BorrowAmount.id.desc())
                .first()
            )

            # Monthly due calculation
            if borrow:
                monthly_base = (
                    (acc.principal_amount / Decimal("20"))
                    + (acc.principal_amount * Decimal("0.01"))
                    if acc.borrowed
                    else (acc.principal_amount / Decimal("20"))
                    + (borrow.borrowed_amount * Decimal("0.01"))
                )
            else:
                monthly_base = (
                    (acc.principal_amount / Decimal("20"))
                    + (acc.principal_amount * Decimal("0.01"))
                    if acc.borrowed
                    else (acc.principal_amount / Decimal("20"))
                )

            # Months passed since start
            mon = abs(
                (today.year - acc.start_date.year) * 12
                + today.month
                - acc.start_date.month
            )

            if mon >= 20:
                count_paid_dues = (
                    db.query(DuePayment)
                    .filter(
                        DuePayment.account_id == acc.id, DuePayment.status == "paid"
                    )
                    .count()
                )

                if count_paid_dues >= 20:
                    acc.status = "paid"

                continue

            # Update account balance
            if borrow:
                if acc.balance != 0:
                    acc.balance = (acc.balance or Decimal("0")) + (
                        borrow.borrowed_amount * Decimal("0.01")
                    )
            else:
                acc.balance = (acc.balance or Decimal("0")) + (
                    acc.principal_amount * Decimal("0.01")
                )

            # Update partner outstanding balance
            partner = db.query(Partner).filter(Partner.id == client.partner_id).first()

            if partner:
                partner.outstanding_balance = (
                    partner.outstanding_balance or Decimal("0")
                ) + monthly_base

            due = DuePayment(
                client_id=client.id,
                account_id=acc.id,
                due_amount=monthly_base,
                roi=Decimal("0"),
                due_date=due_date,
                status="pending",
                paid_amount=Decimal("0"),
            )

            db.add(due)
            created_count += 1

    print(f"Chitfund dues created: {created_count}")
    db.commit()

    return {
        "message": "Shipfund / Chitfund due generation completed successfully",
        "created_count": created_count,
    }
