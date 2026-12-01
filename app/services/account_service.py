from datetime import date
from decimal import Decimal
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.models.models import CustomAccount, Partner
from app.models.models import DuePayment, Transaction
from app.models.models import Client

from app.utils.code_generator import generate_account_code

from app.services.emi_service import (
    generate_finance_dues,
    generate_loan_first_due,
    generate_chit_forward_dues,
)
from app.utils.last_company import get_or_create_today_company


# --------------------------------------------------
# CREATE ACCOUNT + EMI SCHEDULE
# --------------------------------------------------
# IN
def create_account_with_emi(
    db: Session,
    client_id: int,
    category: str,
    principal_amount: float,
    roi: float | None,
    start_date: date,
    partner_id: int,
    *,
    commit: bool = True,
):

    # -------------------------------------------
    # VALIDATE CLIENT
    # -------------------------------------------

    if db.get_bind().dialect.name == "postgresql":
        db.execute(text("SELECT pg_advisory_xact_lock(7041635)"))
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise Exception("Client not found")

    partner = db.query(Partner).filter(Partner.id == partner_id).first()
    if not partner:
        raise Exception("Partner not found")

    # -------------------------------------------
    # CREATE ACCOUNT
    # -------------------------------------------

    account_code = generate_account_code(db)

    borrow_balance = principal_amount
    if category == "chitfund":
        borrow_balance = borrow_balance - (principal_amount * 0.04)

    account = CustomAccount(
        code=account_code,
        client_id=client_id,
        category=category,
        principal_amount=principal_amount,
        balance=borrow_balance,
        roi=roi,
        status="active",
        start_date=start_date,
    )

    db.add(account)
    db.flush()

    # =========================
    # SAVE TO Transaction TABLE
    # =========================

    last_company = get_or_create_today_company(db)
    if category == "chitfund":
        monthly_base = principal_amount / 20
        due = DuePayment(
            account_id=account.id,
            client_id=client_id,
            due_amount=monthly_base,
            roi=0,
            due_date=start_date,
            paid_amount=0,
            status="unpaid",
        )
        db.add(due)
        partner.outstanding_balance += Decimal(str(monthly_base))
        new_txn = Transaction(
            name=client.name,
            client_id=client_id,  # not linked to a client
            account_id=account.id,  # not linked to an account
            payment_type="cash",
            amount=principal_amount,
            roi=roi,
            type="normal",
            event_type="New Client",
        )
        db.add(new_txn)
    else:
        last_company.closing_balance -= Decimal(str(principal_amount))
        partner.invested_amount += Decimal(str(principal_amount))
        new_txn = Transaction(
            name=client.name,
            client_id=client_id,  # not linked to a client
            account_id=account.id,  # not linked to an account
            payment_type="cash",
            amount=principal_amount,
            roi=roi,
            type="withdraw",
            event_type="New Client",
        )
    db.add(new_txn)

    if commit:
        db.commit()
    else:
        db.flush()
    db.refresh(account)

    return account
