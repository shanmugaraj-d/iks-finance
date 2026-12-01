import calendar
from datetime import date
from decimal import Decimal
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import Client, CustomAccount, Partner, Transaction
from app.models.models import BorrowAmount
from app.models.models import DuePayment
from app.schemas.borrow import BorrowAmountRequest, BorrowAmountResponse
from app.utils.last_company import get_or_create_today_company


def borrow_amount(db: Session, data: BorrowAmountRequest) -> BorrowAmountResponse:
    try:
        client_id = data.client_id
        acc_id = data.acc_id
        amount = Decimal(str(data.amount or 0))
        pay_type = data.payment_type
        pay_date = date.today()

        # ───────────────── FIND CLIENT ─────────────────
        client = db.query(Client).filter(Client.id == client_id).first()
        if not client:
            raise ValueError("Client not found")

        # ───────────────── FIND ACCOUNT ─────────────────
        acc = db.query(CustomAccount).filter(CustomAccount.id == acc_id).first()
        if not acc:
            raise ValueError("Account not found")

        # ───────────────── VALIDATE CATEGORY ─────────────────
        if (acc.category or "").lower() != "chitfund":
            raise ValueError("Borrow is allowed only for chitfund accounts")

        # ───────────────── VALIDATE BORROW STATUS ─────────────────
        if acc.borrowed:
            raise ValueError("Amount already borrowed for this account")

        # ───────────────── FIND PARTNER ─────────────────
        partner = None
        if client.partner_id:
            partner = db.query(Partner).filter(Partner.id == client.partner_id).first()

        # ───────────────── GET / CREATE TODAY COMPANY ─────────────────
        last_company = get_or_create_today_company(db)

        account_balance = Decimal(acc.balance or 0)

        # ───────────────── VALIDATE AMOUNT ─────────────────
        if amount <= 0:
            raise ValueError("Borrow amount must be greater than zero")

        if amount > account_balance:
            raise ValueError("Input amount is greater than the borrowable amount")

        # ───────────────── HANDLE FULL BORROW ─────────────────
        if amount == account_balance:
            acc.borrowed = True
            acc.borrowed_date = pay_date

        # ───────────────── UPDATE ACCOUNT ─────────────────
        acc.balance = account_balance - amount

        # ───────────────── UPDATE PARTNER ─────────────────
        if partner:
            partner.invested_amount = Decimal(partner.invested_amount or 0) + amount

        # ───────────────── UPDATE COMPANY ─────────────────
        last_company.closing_balance = (
            Decimal(last_company.closing_balance or 0) - amount
        )

        # ───────────────── CREATE BORROW ENTRY ─────────────────
        borrow = BorrowAmount(
            account_id=acc_id,
            total_borrowable=account_balance,
            borrowed_amount=amount,
            balance_amount=account_balance - amount,
            date=pay_date,
        )
        db.add(borrow)

        # ───────────────── CREATE TRANSACTION ─────────────────
        txn = Transaction(
            client_id=client.id,
            account_id=acc_id,
            amount=amount,
            roi=Decimal("0"),
            payment_type=pay_type,
            type="withdraw",
            event_type="Borrow Amount",
        )
        db.add(txn)

        db.commit()

        return BorrowAmountResponse(
            success=True, message="Borrow payment processed successfully"
        )

    except Exception as e:
        db.rollback()
        raise ValueError(str(e))
