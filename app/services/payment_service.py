from decimal import Decimal
from datetime import date, datetime
from sqlalchemy.orm import Session

from app.models.models import DuePayment
from app.models.models import CustomAccount
from app.models.models import InvestWithdraw
from app.models.models import Transaction
from app.models.models import User
from app.models.models import Client

from app.schemas.payment import InvestWithdrawRequest, InvestWithdrawResponse
from app.utils.last_company import get_or_create_today_company


def invert_withdraw_payment(
    db: Session, data: InvestWithdrawRequest
) -> InvestWithdrawResponse:
    """
    Manual invest / withdraw entry.
    invest_type = "1" => invest
    else => withdraw
    """
    try:
        name = data.name
        payment_type = data.payment_type
        amount = Decimal(data.amount or 0)
        invest_type = str(data.invest_type or "0")
        txn_date = data.date or date.today()
        txn_datetime = txn_date
        note = data.note or ""

        if not name or not payment_type or amount <= 0:
            raise ValueError("Missing or invalid required fields")

        txn_type = "invest" if invest_type == "1" else "withdraw"
        print("Transaction")

        # =========================
        # SAVE TO InvestWithdraw TABLE
        # =========================
        new_invest = InvestWithdraw(
            name=name,
            payment_type=payment_type,
            date=txn_date,
            type=txn_type,
            notes=note,
            amount=amount,
        )
        db.add(new_invest)

        # =========================
        # SAVE TO Transaction TABLE
        # =========================
        print(name, payment_type, txn_datetime)
        new_txn = Transaction(
            name=name,
            client_id=None,
            account_id=None,
            payment_type=payment_type,
            amount=amount,
            roi=Decimal("0"),
            type=txn_type,
            event_type="Manual Transaction",
            created_at=txn_datetime,
        )
        db.add(new_txn)

        # =========================
        # COMPANY BALANCE UPDATE
        # =========================
        last_company = get_or_create_today_company(db)

        if last_company:
            if invest_type == "1":
                last_company.closing_balance = (
                    Decimal(last_company.closing_balance or 0) + amount
                )
            else:
                last_company.closing_balance = (
                    Decimal(last_company.closing_balance or 0) - amount
                )

        db.commit()
        db.refresh(new_txn)
        print(10)
        return InvestWithdrawResponse(
            success=True,
            message="Transaction saved",
            transaction_id=new_txn.id,
        )

    except Exception as e:
        db.rollback()
        raise ValueError(str(e))
