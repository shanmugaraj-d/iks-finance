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


def resolve_tenure_months(
    category: str | None, tenure_months: int | None = None
) -> int | None:
    """Return configured installment count or category default."""
    if tenure_months is not None and int(tenure_months) > 0:
        return int(tenure_months)
    cat = (category or "").strip().lower()
    if cat == "chitfund":
        return 20
    if cat == "finance":
        return 10
    return None


def resolve_account_due_amount(db: Session, account: CustomAccount) -> Decimal:
    """Resolve current per-installment due amount for an account."""
    if account.custom_due_amount is not None:
        return Decimal(account.custom_due_amount)
    latest_unpaid = (
        db.query(DuePayment)
        .filter(
            DuePayment.account_id == account.id,
            DuePayment.status.in_(["pending", "overdue", "unpaid"]),
        )
        .order_by(DuePayment.due_date.desc())
        .first()
    )
    if latest_unpaid and latest_unpaid.due_amount is not None:
        return Decimal(latest_unpaid.due_amount)
    tenure = resolve_tenure_months(account.category, account.tenure_months)
    if tenure and tenure > 0 and account.principal_amount is not None:
        return Decimal(account.principal_amount) / Decimal(tenure)
    return Decimal("0")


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
    tenure_months: int | None = None,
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

    effective_tenure = resolve_tenure_months(category, tenure_months)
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
        tenure_months=effective_tenure,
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
        installments = effective_tenure or 20
        monthly_base = Decimal(str(principal_amount)) / Decimal(installments)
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
