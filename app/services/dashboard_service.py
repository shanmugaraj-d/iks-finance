"""
dashboard_service.py
Responsible for: aggregating data for the admin dashboard page.
Layer: Service — called only by dashboard API router.
"""

from decimal import Decimal
from datetime import date, datetime
from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import func, case, and_

from app.models.models import CustomAccount
from app.models.models import BorrowAmount
from app.models.models import Client
from app.models.models import DuePayment
from app.models.models import Partner
from app.models.models import Transaction
from app.schemas.borrow import RecentBorrowItem
from app.schemas.dashboard_schema import (
    DashboardSummary,
    OpeningClosingBalance,
    TodayTransaction,
    UnpaidDueItem,
    newClientsItem,
    DefaulterItem,
    DashboardResponse,
)
from app.schemas.due import RecentDuePaidItem
from app.utils.last_company import get_or_create_today_company


def get_dashboard_data(
    db: Session,
    start_date: date,
    end_date: date,
    partner_id: int | None = None,
) -> DashboardResponse:
    summary = _build_summary(db, partner_id)
    balance = _build_balance(db, partner_id)
    today_txns = _get_today_transactions(db, partner_id)
    recent_borrows = _get_recent_borrows(db, partner_id)
    newClients = _get_new_clients(db, partner_id)
    defaulters = _get_defaulters(db, partner_id)
    paid_dues = _get_recent_paid_dues(db, partner_id)

    return DashboardResponse(
        summary=summary,
        balance=balance,
        today_transactions=today_txns,
        recent_borrows=recent_borrows,
        newClients=newClients,
        defaulters=defaulters,
        paid_dues=paid_dues,
    )


# ── Summary cards ─────────────────────────────────────────────────────────────


def _build_summary(db: Session, partner_id: int) -> DashboardSummary:

    today = date.today()
    today_txns = _get_today_transactions(db, partner_id)

    # -----------------------------
    # NEW METRICS
    # -----------------------------

    # 1. New Clients Today
    new_clients_today_q = db.query(func.count(Client.id)).filter(
        func.date(Client.created_at) == today
    )
    if partner_id:
        new_clients_today_q = new_clients_today_q.filter(
            Client.partner_id == partner_id
        )
    new_clients_today = new_clients_today_q.scalar() or 0

    # 2. Loan Given Today
    loan_given_today_q = (
        db.query(func.coalesce(func.sum(CustomAccount.principal_amount), Decimal("0")))
        .join(Client, CustomAccount.client_id == Client.id)
        .filter(
            func.date(CustomAccount.created_at) == today,
            CustomAccount.category.in_(["loan", "finance"]),
        )
    )
    if partner_id:
        loan_given_today_q = loan_given_today_q.filter(Client.partner_id == partner_id)
    loan_given_today = loan_given_today_q.scalar() or Decimal("0")

    # 3. No. of Dues Collected Today
    dues_count_today_q = (
        db.query(func.count(DuePayment.id))
        .join(Client, DuePayment.client_id == Client.id)
        .filter(
            DuePayment.status == "paid",
            func.date(DuePayment.payment_date) == today,
        )
    )
    if partner_id:
        dues_count_today_q = dues_count_today_q.filter(Client.partner_id == partner_id)
    dues_collected_count_today = dues_count_today_q.scalar() or 0

    # 4. Due Collected Amount Today
    dues_amount_today_q = (
        db.query(func.coalesce(func.sum(DuePayment.paid_amount), Decimal("0")))
        .join(Client, DuePayment.client_id == Client.id)
        .filter(
            DuePayment.status == "paid",
            func.date(DuePayment.payment_date) == today,
        )
    )
    if partner_id:
        dues_amount_today_q = dues_amount_today_q.filter(
            Client.partner_id == partner_id
        )
    dues_collected_amount_today = dues_amount_today_q.scalar() or Decimal("0")

    # 5. Borrowed Amount Today (from BorrowAmount table)
    borrowed_today_q = (
        db.query(func.coalesce(func.sum(BorrowAmount.borrowed_amount), Decimal("0")))
        .join(CustomAccount, BorrowAmount.account_id == CustomAccount.id)
        .join(Client, CustomAccount.client_id == Client.id)
        .filter(func.date(BorrowAmount.date) == today)
    )
    if partner_id:
        borrowed_today_q = borrowed_today_q.filter(Client.partner_id == partner_id)
    borrowed_amount_today = borrowed_today_q.scalar() or Decimal("0")
    return DashboardSummary(
        today_trx=today_txns,
        new_clients_today=new_clients_today,
        loan_given_today=loan_given_today,
        dues_collected_count_today=dues_collected_count_today,
        dues_collected_amount_today=dues_collected_amount_today,
        borrowed_amount_today=borrowed_amount_today,
    )


# ── Opening / Closing balance ─────────────────────────────────────────────────


def _build_balance(db: Session, partner_id: int | None = None) -> OpeningClosingBalance:
    company = get_or_create_today_company(db)
    return OpeningClosingBalance(
        opening_balance=company.opening_balance, closing_balance=company.closing_balance
    )


# ── Today's transactions ──────────────────────────────────────────────────────


def _get_today_transactions(
    db: Session, partner_id: int | None = None
) -> List[TodayTransaction]:
    today = date.today()

    query = (
        db.query(Transaction, Client, CustomAccount)
        .outerjoin(Client, Transaction.client_id == Client.id)
        .outerjoin(CustomAccount, Transaction.account_id == CustomAccount.id)
        .filter(func.date(Transaction.created_at) == today)
        .order_by(Transaction.created_at.desc())
    )

    if partner_id:
        query = query.filter(Client.partner_id == partner_id)

    rows = query.all()

    result = []
    for txn, client, acc in rows:
        result.append(
            TodayTransaction(
                client_name=client.name if client else txn.name,
                client_id=client.id if client else None,
                account_code=acc.code if acc else None,
                category=acc.category if acc else None,
                amount=txn.amount,
                interest_amount=txn.roi or Decimal("0"),
                type=txn.type,
                event_type=txn.event_type,
                payment_type=txn.payment_type,
                created_at=txn.created_at.date() if txn.created_at else today,
            )
        )

    return result


# ── Unpaid dues within date range ─────────────────────────────────────────────


def _get_unpaid_dues(
    db: Session, start_date: date, end_date: date, partner_id: int | None = None
) -> List[UnpaidDueItem]:
    query = (
        db.query(DuePayment, Client, CustomAccount)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(
            DuePayment.due_date.between(start_date, end_date),
            DuePayment.status.in_(["pending", "overdue"]),
        )
        .order_by(DuePayment.due_date.asc())
    )
    if partner_id:
        query = query.filter(Client.partner_id == partner_id)
    rows = query.all()

    result = []
    for due, client, acc in rows:
        result.append(
            UnpaidDueItem(
                client_name=client.name,
                client_id=client.id,
                client_code=client.code,
                account_code=acc.code,
                category=acc.category,
                due_amount=due.due_amount,
                interest_amount=due.interest_amount or Decimal("0"),
                due_date=due.due_date,
                status=due.status,
            )
        )
    return result


def _get_new_clients(
    db: Session, partner_id: int | None = None
) -> List[newClientsItem]:
    query = (
        db.query(CustomAccount, Client)
        .join(Client, CustomAccount.client_id == Client.id)
        .order_by(CustomAccount.created_at.desc())
    )

    if partner_id:
        query = query.filter(Client.partner_id == partner_id)

    rows = query.limit(15).all()

    result = []
    for acc, client in rows:
        result.append(
            newClientsItem(
                name=client.name,
                date=acc.created_at.date() if acc.created_at else date.today(),
                amount=int(acc.principal_amount or 0),
                category=acc.category or "",
                client_id=client.id,
                account_code=acc.code,
            )
        )

    return result


# ── Defaulters (clients with 2+ unpaid dues on any account) ──────────────────


def _get_defaulters(db: Session, partner_id: int | None = None) -> List[DefaulterItem]:
    """
    Returns clients where any single account has >= 2 pending/overdue dues.
    Sorted by unpaid_due_count descending.
    """
    subq = (
        db.query(
            DuePayment.client_id,
            DuePayment.account_id,
            func.count(DuePayment.id).label("unpaid_count"),
        )
        .filter(DuePayment.status.in_(["pending", "overdue"]))
        .group_by(DuePayment.client_id, DuePayment.account_id)
        .having(func.count(DuePayment.id) >= 2)
        .subquery()
    )

    query = (
        db.query(subq.c.unpaid_count, Client, CustomAccount, Partner)
        .join(Client, Client.id == subq.c.client_id)
        .join(CustomAccount, CustomAccount.id == subq.c.account_id)
        .outerjoin(Partner, Partner.id == Client.partner_id)
        .order_by(subq.c.unpaid_count.desc())
    )
    if partner_id:
        query = query.filter(Client.partner_id == partner_id)
    rows = query.limit(20).all()

    result = []
    for unpaid_count, client, acc, partner in rows:
        result.append(
            DefaulterItem(
                client_id=client.id,
                client_name=client.name,
                client_code=client.code,
                mobile=client.phone,
                partner_name=partner.name if partner else None,
                category=acc.category,
                account_code=acc.code,
                unpaid_due_count=unpaid_count,
            )
        )
    return result


def _get_recent_borrows(
    db: Session, partner_id: int | None = None
) -> List[RecentBorrowItem]:
    query = (
        db.query(BorrowAmount, CustomAccount, Client)
        .join(CustomAccount, BorrowAmount.account_id == CustomAccount.id)
        .join(Client, CustomAccount.client_id == Client.id)
        .order_by(BorrowAmount.date.desc())
    )

    if partner_id:
        query = query.filter(Client.partner_id == partner_id)

    rows = query.limit(15).all()

    result = []
    for borrow, acc, client in rows:
        result.append(
            RecentBorrowItem(
                name=client.name,
                date=borrow.date if borrow.date else date.today(),
                borrowed_amount=int(borrow.borrowed_amount or 0),
                total_borrowable=int(borrow.total_borrowable or 0),
                balance_amount=int(borrow.balance_amount or 0),
                category=acc.category or "",
                client_id=client.id,
                account_code=acc.code,
            )
        )

    return result


def _get_recent_paid_dues(
    db: Session, partner_id: int | None = None
) -> List[RecentDuePaidItem]:
    query = (
        db.query(DuePayment, CustomAccount, Client)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .join(Client, DuePayment.client_id == Client.id)
        .filter(DuePayment.payment_date.isnot(None))
        .order_by(DuePayment.payment_date.desc())
    )

    if partner_id:
        query = query.filter(Client.partner_id == partner_id)

    rows = query.limit(15).all()

    result = []
    for due, acc, client in rows:
        result.append(
            RecentDuePaidItem(
                name=client.name,
                date=due.payment_date if due.payment_date else date.today(),
                paid_amount=int(due.paid_amount or 0),
                due_amount=int(due.due_amount or 0),
                roi=int(due.roi or 0),
                category=acc.category or "",
                client_id=client.id,
                account_code=acc.code,
                status=due.status or "pending",
            )
        )

    return result
