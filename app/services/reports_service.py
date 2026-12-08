"""
reports_service.py
Responsible for: data aggregation for reports page, client list, due payments page,
                 and client profile page.
Layer: Service — called only by reports API router.
No payment logic lives here. No ledger writes.
"""

from decimal import Decimal
from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from app.models.models import CustomAccount
from app.models.models import BorrowAmount
from app.models.models import Client
from app.models.models import DuePayment
from app.models.models import Partner
from app.models.models import Transaction
from app.services.account_service import resolve_account_due_amount, resolve_tenure_months
from app.schemas.due import (
    CustomTransactionRequest,
    CustomTransactionResponse,
    PayDueRequest,
    PayDueResponse,
)
from app.schemas.reports_schema import (
    AccountSummary,
    BalanceSheetItem,
    BorrowHistoryItem,
    ClientDueItem,
    ClientInfo,
    ClientListItem,
    ClientListResponse,
    ClientProfileResponse,
    ClientTransactionHistoryItem,
    ClientTransactionHistoryResponse,
    ClientSearchItem,
    ClientSearchResponse,
    DelayChartPoint,
    DueDashboardResponse,
    DueItemResponse,
    DuePaymentItem,
    DuePaymentSummary,
    DuePaymentsResponse,
    DueStatsSummary,
    GeneralReportResponse,
    GeneralReportSummaryResponse,
    NewClientItem,
    RecentTransactionItem,
    ReportType,
    SaveNotesRequest,
    SaveNotesResponse,
    SimpleAccount,
    UnpaidDueReportItem,
)
from app.utils.last_company import get_or_create_today_company
from app.services.cibil_service import calculate_cibil_score


def get_client_search_list(
    db: Session, search: Optional[str] = None, partner_id: Optional[int] = None
) -> ClientSearchResponse:
    query = db.query(Client).filter(Client.is_active == True)
    if partner_id:
        query = query.filter(Client.partner_id == partner_id)
    if search:
        query = query.filter(
            Client.name.ilike(f"%{search}%") | Client.code.ilike(f"%{search}%")
        )
    clients = query.order_by(Client.created_at.desc()).limit(20).all()
    items = [
        ClientSearchItem(client_id=client.id, name=client.name, client_code=client.code)
        for client in clients
    ]
    return ClientSearchResponse(clients=items, total=len(items))


def get_general_report(
    db: Session,
    start_date: date,
    end_date: date,
    report_type: ReportType,
    partner_id: Optional[int] = None,
    section: Optional[str] = None,
) -> GeneralReportResponse:
    category_filter = None if report_type == ReportType.general else report_type.value
    requested_section = (section or "all").strip()
    return GeneralReportResponse(
        recent_transactions=_get_recent_transactions(
            db, start_date, end_date, category_filter, partner_id
        )
        if requested_section in ("all", "recent")
        else [],
        new_clients=_get_new_clients(
            db, start_date, end_date, category_filter, partner_id
        )
        if requested_section in ("all", "newClients")
        else [],
        unpaid_dues=_get_unpaid_dues_report(
            db, start_date, end_date, category_filter, partner_id
        )
        if requested_section in ("all", "unpaid")
        else [],
        balance_sheet=_get_balance_sheet(
            db, start_date, end_date, category_filter, partner_id
        )
        if requested_section in ("all", "invoice")
        else [],
        start_date=start_date,
        end_date=end_date,
        report_type=report_type,
    )


from datetime import datetime, time
from decimal import Decimal
from typing import Optional, List
from sqlalchemy.orm import Session


def _get_recent_transactions(
    db: Session,
    start_date: date,
    end_date: date,
    category: Optional[str],
    partner_id: Optional[int],
) -> List[RecentTransactionItem]:
    start_dt = datetime.combine(start_date, time.min)
    end_dt = datetime.combine(end_date, time.max)
    q = (
        db.query(Transaction, Client, CustomAccount)
        .outerjoin(Client, Transaction.client_id == Client.id)
        .outerjoin(CustomAccount, Transaction.account_id == CustomAccount.id)
        .filter(Transaction.created_at.between(start_dt, end_dt))
    )
    if category:
        q = q.filter(CustomAccount.category == category)
    if partner_id:
        q = q.filter(Client.partner_id == partner_id)
    rows = q.order_by(Transaction.created_at.desc()).all()
    result = []
    for txn, client, acc in rows:
        total = Decimal(txn.amount or 0) + Decimal(txn.roi or 0)
        result.append(
            RecentTransactionItem(
                client_name=client.name if client else txn.name,
                client_id=client.id if client else None,
                client_code=client.code if client else "-",
                account_id=acc.id if acc else None,
                account_code=acc.code if acc else "-",
                category=acc.category if acc else "Manual",
                amount=txn.amount,
                roi=txn.roi or Decimal("0"),
                total_amount=total,
                event_type=txn.event_type,
                type=txn.type,
                payment_type=txn.payment_type,
                created_at=txn.created_at.date() if txn.created_at else start_date,
            )
        )
    return result


def _get_new_clients(
    db: Session,
    start_date: date,
    end_date: date,
    category: Optional[str],
    partner_id: Optional[int],
) -> List[NewClientItem]:
    q = (
        db.query(Client, CustomAccount, Partner)
        .join(CustomAccount, CustomAccount.client_id == Client.id)
        .outerjoin(Partner, Partner.id == Client.partner_id)
        .filter(func.date(Client.created_at).between(start_date, end_date))
    )
    if category:
        q = q.filter(CustomAccount.category == category)
    if partner_id:
        q = q.filter(Client.partner_id == partner_id)
    rows = q.order_by(Client.created_at.desc()).all()
    result = []
    for client, acc, partner in rows:
        result.append(
            NewClientItem(
                client_id=client.id,
                client_code=client.code,
                client_name=client.name,
                phone=client.phone,
                partner_name=partner.name if partner else None,
                account_code=acc.code,
                category=acc.category,
                principal_amount=acc.principal_amount,
                roi=acc.roi,
                start_date=acc.start_date,
                created_at=client.created_at.date()
                if client.created_at
                else start_date,
            )
        )
    return result


def _get_unpaid_dues_report(
    db: Session,
    start_date: date,
    end_date: date,
    category: Optional[str],
    partner_id: Optional[int],
) -> List[UnpaidDueReportItem]:
    q = (
        db.query(DuePayment, Client, CustomAccount)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(
            DuePayment.due_date.between(start_date, end_date),
            DuePayment.status.in_(["pending", "overdue"]),
        )
    )
    if category:
        q = q.filter(CustomAccount.category == category)
    if partner_id:
        q = q.filter(Client.partner_id == partner_id)
    rows = q.order_by(DuePayment.due_date.desc()).all()
    result = []
    for due, client, acc in rows:
        total = due.due_amount
        result.append(
            UnpaidDueReportItem(
                client_name=client.name,
                client_id=client.id,
                client_code=client.code,
                account_code=acc.code,
                category=acc.category,
                due_amount=due.due_amount,
                roi=due.roi or Decimal("0"),
                total_due=total,
                due_date=due.due_date,
                status=due.status,
            )
        )
    return result


def _get_balance_sheet(
    db: Session,
    start_date: date,
    end_date: date,
    category: Optional[str],
    partner_id: Optional[int],
) -> List[BalanceSheetItem]:
    q = (
        db.query(DuePayment, Client, CustomAccount)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(DuePayment.due_date.between(start_date, end_date))
    )
    if category:
        q = q.filter(CustomAccount.category == category)
    if partner_id:
        q = q.filter(Client.partner_id == partner_id)
    rows = q.order_by(DuePayment.due_date.asc()).all()
    result = []
    for due, client, acc in rows:
        total = due.due_amount
        result.append(
            BalanceSheetItem(
                client_name=client.name,
                client_id=client.id,
                client_code=client.code,
                account_code=acc.code,
                category=acc.category,
                due_amount=due.due_amount,
                roi=due.roi or Decimal("0"),
                total_amount=total,
                due_date=due.due_date,
                payment_date=due.payment_date,
                status=due.status,
            )
        )
    return result


def get_general_report_summary(
    db: Session,
    start_date: date,
    end_date: date,
    report_type: ReportType = ReportType.general,
    partner_id: Optional[int] = None,
) -> GeneralReportSummaryResponse:
    """
    Separate overall summary/KPI API for dashboard cards.
    Supports category/report_type filtering.
    """
    category_filter = None if report_type == ReportType.general else report_type.value
    dues_generated_q = (
        db.query(
            func.count(DuePayment.id),
            func.coalesce(
                func.sum(DuePayment.due_amount + func.coalesce(DuePayment.roi, 0)), 0
            ),
        )
        .select_from(DuePayment)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(DuePayment.due_date.between(start_date, end_date))
    )
    if partner_id:
        dues_generated_q = dues_generated_q.filter(Client.partner_id == partner_id)
    if category_filter:
        dues_generated_q = dues_generated_q.filter(
            CustomAccount.category == category_filter
        )
    dues_generated = dues_generated_q.first()
    dues_generated_paid_q = (
        db.query(
            func.count(DuePayment.id),
            func.coalesce(
                func.sum(DuePayment.due_amount + func.coalesce(DuePayment.roi, 0)), 0
            ),
        )
        .select_from(DuePayment)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(
            DuePayment.due_date.between(start_date, end_date),
            DuePayment.payment_date.between(start_date, end_date),
            func.lower(DuePayment.status) == "paid",
        )
    )
    if partner_id:
        dues_generated_paid_q = dues_generated_paid_q.filter(
            Client.partner_id == partner_id
        )
    if category_filter:
        dues_generated_paid_q = dues_generated_paid_q.filter(
            CustomAccount.category == category_filter
        )
    dues_generated_paid = dues_generated_paid_q.first()
    dues_paid_in_period_q = (
        db.query(
            func.count(DuePayment.id),
            func.coalesce(
                func.sum(DuePayment.due_amount + func.coalesce(DuePayment.roi, 0)), 0
            ),
        )
        .select_from(DuePayment)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .filter(
            DuePayment.payment_date.between(start_date, end_date),
            func.lower(DuePayment.status) == "paid",
        )
    )
    if partner_id:
        dues_paid_in_period_q = dues_paid_in_period_q.filter(
            Client.partner_id == partner_id
        )
    if category_filter:
        dues_paid_in_period_q = dues_paid_in_period_q.filter(
            CustomAccount.category == category_filter
        )
    dues_paid_in_period = dues_paid_in_period_q.first()
    generated_count = int(dues_generated[0] or 0)
    generated_amount = Decimal(dues_generated[1] or 0)
    generated_paid_count = int(dues_generated_paid[0] or 0)
    generated_paid_amount = Decimal(dues_generated_paid[1] or 0)
    dues_paid_count = int(dues_paid_in_period[0] or 0)
    dues_paid_amount = Decimal(dues_paid_in_period[1] or 0)
    generated_unpaid_count = generated_count - generated_paid_count
    generated_unpaid_amount = generated_amount - generated_paid_amount
    other_paid_count = dues_paid_count - generated_paid_count
    other_paid_amount = dues_paid_amount - generated_paid_amount
    account_disbursed_amount_q = (
        db.query(func.coalesce(func.sum(CustomAccount.principal_amount), 0))
        .select_from(CustomAccount)
        .join(Client, CustomAccount.client_id == Client.id)
        .filter(func.date(CustomAccount.created_at).between(start_date, end_date))
    )
    if category_filter:
        account_disbursed_amount_q = account_disbursed_amount_q.filter(
            CustomAccount.category == category_filter
        )
    else:
        account_disbursed_amount_q = account_disbursed_amount_q.filter(
            CustomAccount.category.in_(["finance", "loan"])
        )
    if partner_id:
        account_disbursed_amount_q = account_disbursed_amount_q.filter(
            Client.partner_id == partner_id
        )
    finance_loan_amount = Decimal(account_disbursed_amount_q.scalar() or 0)
    borrowed_amount_q = (
        db.query(func.coalesce(func.sum(BorrowAmount.borrowed_amount), 0))
        .select_from(BorrowAmount)
        .join(CustomAccount, BorrowAmount.account_id == CustomAccount.id)
        .join(Client, CustomAccount.client_id == Client.id)
        .filter(func.date(BorrowAmount.date).between(start_date, end_date))
    )
    if partner_id:
        borrowed_amount_q = borrowed_amount_q.filter(Client.partner_id == partner_id)
    if category_filter:
        borrowed_amount_q = borrowed_amount_q.filter(
            CustomAccount.category == category_filter
        )
    borrowed_amount = Decimal(borrowed_amount_q.scalar() or 0)
    manual_withdraw_q = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .select_from(Transaction)
        .join(Client, Transaction.client_id == Client.id)
        .join(CustomAccount, Transaction.account_id == CustomAccount.id)
        .filter(
            func.date(Transaction.created_at).between(start_date, end_date),
            func.lower(Transaction.type) == "withdraw",
        )
    )
    if partner_id:
        manual_withdraw_q = manual_withdraw_q.filter(Client.partner_id == partner_id)
    if category_filter:
        manual_withdraw_q = manual_withdraw_q.filter(
            CustomAccount.category == category_filter
        )
    manual_withdraw = Decimal(manual_withdraw_q.scalar() or 0)
    withdraw_total = finance_loan_amount + borrowed_amount + manual_withdraw
    dues_paid = dues_paid_amount
    manual_invest_q = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .select_from(Transaction)
        .join(Client, Transaction.client_id == Client.id)
        .join(CustomAccount, Transaction.account_id == CustomAccount.id)
        .filter(
            func.date(Transaction.created_at).between(start_date, end_date),
            func.lower(Transaction.type) == "invest",
            func.lower(Transaction.event_type) != "due payment",
        )
    )
    if partner_id:
        manual_invest_q = manual_invest_q.filter(Client.partner_id == partner_id)
    if category_filter:
        manual_invest_q = manual_invest_q.filter(
            CustomAccount.category == category_filter
        )
    manual_invest = Decimal(manual_invest_q.scalar() or 0)
    invest_total = dues_paid + manual_invest
    return GeneralReportSummaryResponse(
        withdraw=withdraw_total,
        finance_loan_amount=finance_loan_amount,
        borrowed_amount=borrowed_amount,
        manual_withdraw=manual_withdraw,
        dues_paid=dues_paid,
        manual_invest=manual_invest,
        invest=invest_total,
        due_stats=DueStatsSummary(
            generated_count=generated_count,
            generated_amount=generated_amount,
            generated_paid_count=generated_paid_count,
            generated_paid_amount=generated_paid_amount,
            generated_unpaid_count=generated_unpaid_count,
            generated_unpaid_amount=generated_unpaid_amount,
            other_paid_count=other_paid_count,
            other_paid_amount=other_paid_amount,
        ),
    )


from collections import defaultdict
from datetime import date
import calendar


def get_client_delay_by_month_sqlalchemy(db, client_id, account_id):
    today = date.today()
    dues = (
        db.query(DuePayment.due_date, DuePayment.payment_date)
        .filter(
            DuePayment.client_id == client_id,
            DuePayment.account_id == account_id,
            DuePayment.due_date != None,
        )
        .order_by(DuePayment.due_date.asc())
        .all()
    )
    if not dues:
        return ([], [])
    monthly_delay = defaultdict(int)
    for due_date, payment_date in dues:
        delay = max(0, ((payment_date or today) - due_date).days)
        monthly_delay[due_date.year, due_date.month] += delay
    sorted_keys = sorted(monthly_delay.keys())
    months = []
    delays = []
    for year, month in sorted_keys:
        months.append(f"{calendar.month_name[month]} {year}")
        delays.append(monthly_delay[year, month])
    return (months, delays)


from datetime import date
from decimal import Decimal
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from decimal import Decimal
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from decimal import Decimal
from sqlalchemy.orm import Session
from typing import Optional, List
from decimal import Decimal
from sqlalchemy.orm import Session
from datetime import date
from collections import defaultdict
import calendar


def get_client_profile(
    db: Session, client_id: int, account_id: Optional[int] = None
) -> ClientProfileResponse:
    client: Client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise ValueError(f"Client {client_id} not found")
    partner: Optional[Partner] = (
        db.query(Partner).filter(Partner.id == client.partner_id).first()
        if client.partner_id
        else None
    )
    accounts_orm = (
        db.query(CustomAccount)
        .filter(CustomAccount.client_id == client_id)
        .order_by(CustomAccount.id.asc())
        .all()
    )
    if not accounts_orm:
        raise ValueError(f"No accounts found for client {client_id}")
    accounts = [
        SimpleAccount(account_id=acc.id, account_code=acc.code) for acc in accounts_orm
    ]
    selected_acc_orm = (
        next((acc for acc in accounts_orm if acc.id == account_id), None)
        if account_id
        else None
    ) or accounts_orm[0]
    dues_orm = (
        db.query(DuePayment)
        .filter(DuePayment.account_id == selected_acc_orm.id)
        .order_by(DuePayment.due_date.asc())
        .all()
    )
    dues = []
    paid_count = 0
    unpaid_count = 0
    total_paid_amount = Decimal("0")
    for d in dues_orm:
        status = (d.status or "").strip().lower()
        if status == "paid":
            paid_count += 1
            total_paid_amount += Decimal(d.paid_amount or d.due_amount or 0)
        else:
            unpaid_count += 1
        dues.append(
            ClientDueItem(
                due_id=d.id,
                account_code=selected_acc_orm.code,
                category=selected_acc_orm.category or "",
                due_amount=d.due_amount or Decimal("0"),
                roi=selected_acc_orm.roi or Decimal("0"),
                due_date=d.due_date,
                payment_date=getattr(d, "payment_date", None),
                status=d.status or "",
                paid_amount=d.paid_amount or Decimal("0"),
            )
        )
    effective_tenure = resolve_tenure_months(
        selected_acc_orm.category, selected_acc_orm.tenure_months
    )
    current_due_amount = resolve_account_due_amount(db, selected_acc_orm)
    progress_denom = effective_tenure or len(dues_orm)
    payment_percent = (
        min(100, int(round((paid_count / progress_denom) * 100)))
        if progress_denom > 0
        else 0
    )
    account = AccountSummary(
        account_id=selected_acc_orm.id,
        account_code=selected_acc_orm.code,
        category=selected_acc_orm.category or "",
        principal_amount=selected_acc_orm.principal_amount or Decimal("0"),
        balance=selected_acc_orm.balance or Decimal("0"),
        roi=selected_acc_orm.roi or Decimal("0"),
        tenure_months=effective_tenure,
        due_amount=current_due_amount,
        total_dues_count=len(dues_orm),
        status=selected_acc_orm.status or "",
        start_date=selected_acc_orm.start_date,
        paid_amount=total_paid_amount,
        payment_percent=payment_percent,
    )
    borrow_history = []
    if (selected_acc_orm.category or "").lower() == "chitfund":
        borrow_orm = (
            db.query(BorrowAmount)
            .filter(BorrowAmount.account_id == selected_acc_orm.id)
            .order_by(BorrowAmount.date.asc())
            .all()
        )
        borrow_history = [
            BorrowHistoryItem(
                borrow_id=b.id,
                account_code=selected_acc_orm.code,
                total_borrowable=b.total_borrowable or Decimal("0"),
                borrowed_amount=b.borrowed_amount or Decimal("0"),
                balance_amount=getattr(b, "balance_amount", None),
                updated_at=b.date,
            )
            for b in borrow_orm
        ]
    month_trend, delay_trend = ([], [])
    month_trend, delay_trend = get_client_delay_by_month_sqlalchemy(
        db=db, client_id=client_id, account_id=selected_acc_orm.id
    )
    delay_chart = [
        DelayChartPoint(month=month, delay_days=delay)
        for month, delay in zip(month_trend, delay_trend)
    ]
    cibil = calculate_cibil_score(db, client_id)
    return ClientProfileResponse(
        client=ClientInfo(
            client_id=client.id,
            client_code=client.code,
            client_name=client.name,
            phone=client.phone,
            partner_name=partner.name if partner else None,
            is_active=client.is_active,
            cibil_score=cibil["score"],
            cibil_status=cibil["status"],
            cibil_reason=cibil["reason"],
        ),
        accounts=accounts,
        account=account,
        dues=dues,
        borrow_history=borrow_history,
        delay_chart=delay_chart,
        paid_count=paid_count,
        unpaid_count=unpaid_count,
        month_trend=month_trend,
        delay_trend=delay_trend,
        cibil=cibil,
    )


def get_client_transaction_history(
    db: Session, client_id: int, account_id: Optional[int] = None
) -> ClientTransactionHistoryResponse:
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise ValueError(f"Client {client_id} not found")
    query = (
        db.query(Transaction, CustomAccount, DuePayment)
        .outerjoin(CustomAccount, Transaction.account_id == CustomAccount.id)
        .outerjoin(DuePayment, Transaction.due_id == DuePayment.id)
        .filter(Transaction.client_id == client_id)
    )
    if account_id:
        query = query.filter(Transaction.account_id == account_id)
    rows = query.order_by(Transaction.created_at.desc()).all()
    items = []
    for txn, account, due in rows:
        amount = Decimal(txn.amount or 0)
        roi = Decimal(txn.roi or 0)
        status = (due.status if due else None) or (
            "reversed" if txn.reference_transaction_id else "completed"
        )
        items.append(
            ClientTransactionHistoryItem(
                transaction_id=txn.id,
                client_id=client.id,
                client_name=client.name,
                client_code=client.code,
                account_id=account.id if account else txn.account_id,
                account_code=account.code if account else "-",
                category=account.category if account else "Manual",
                due_id=txn.due_id,
                type=txn.type or "",
                event_type=txn.event_type,
                payment_type=txn.payment_type,
                amount=amount,
                roi=roi,
                total_amount=amount + roi,
                status=status,
                created_at=txn.created_at,
            )
        )
    return ClientTransactionHistoryResponse(transactions=items, total=len(items))


def pay_due(db: Session, data: PayDueRequest) -> PayDueResponse:
    try:
        client_id = data.client_id
        acc_id = data.acc_id
        due_date = data.due_date
        pay_date = date.today()
        pay_type = data.payment_type
        due = (
            db.query(DuePayment)
            .filter(
                DuePayment.client_id == client_id,
                DuePayment.account_id == acc_id,
                DuePayment.due_date == due_date,
            )
            .first()
        )
        if not due:
            raise ValueError("Due not found")
        account = db.query(CustomAccount).filter(CustomAccount.id == acc_id).first()
        if not account:
            raise ValueError("Account not found")
        client = db.query(Client).filter(Client.id == client_id).first()
        if not client:
            raise ValueError("Client not found")
        partnerdb = None
        if client.partner_id:
            partnerdb = (
                db.query(Partner).filter(Partner.id == client.partner_id).first()
            )
        last_company = get_or_create_today_company(db)
        due.status = "paid"
        due.payment_date = pay_date
        due.paid_amount = Decimal(due.due_amount or 0)
        due_amount = Decimal(due.due_amount or 0)
        due_roi = Decimal(due.roi or 0)
        partnerdb.amount_collected = (
            Decimal(partnerdb.amount_collected or 0) + due_amount
        )
        partnerdb.total_revenue = (
            Decimal(partnerdb.total_revenue or 0) + due_amount + due_roi
        )
        partnerdb.outstanding_balance = (
            Decimal(partnerdb.outstanding_balance or 0) - due_amount - due_roi
        )
        print(last_company.closing_balance)
        last_company.closing_balance = (
            Decimal(last_company.closing_balance or 0) + due_amount + due_roi
        )
        print(last_company.closing_balance)
        new_txn = Transaction(
            client_id=client.id,
            account_id=acc_id,
            due_id=due.id,
            amount=due_amount,
            roi=due_roi,
            payment_type=pay_type,
            type="invest",
            event_type="Due Payment",
        )
        db.add(new_txn)
        db.flush()
        if hasattr(account, "notes"):
            existing_notes = account.notes or ""
            account.notes = (
                existing_notes
                + f"- Due {float(due_amount)} dated {due.due_date} paid fully on {pay_date}\n"
            )
        if (account.category or "").lower() != "chitfund":
            new_balance = Decimal(account.balance or 0) - due_amount
            if new_balance <= 0:
                account.balance = Decimal("0")
                account.status = "paid"
            else:
                account.balance = new_balance
        if (account.category or "").lower() == "chitfund":
            effective_tenure = (
                resolve_tenure_months(account.category, account.tenure_months) or 20
            )
            count_paid_dues = (
                db.query(DuePayment)
                .filter(
                    DuePayment.account_id == acc_id,
                    func.lower(DuePayment.status) == "paid",
                )
                .count()
            )
            if count_paid_dues >= effective_tenure:
                account.status = "paid"
        db.commit()
        return PayDueResponse(
            success=True, message="Due payment processed successfully"
        )
    except Exception as e:
        db.rollback()
        raise ValueError(str(e))


def custom_transaction(
    db: Session, data: CustomTransactionRequest
) -> CustomTransactionResponse:
    try:
        client_id = data.client_id
        acc_id = data.acc_id
        custom_amount = Decimal(data.amount or 0)
        custom_roi = Decimal(data.roi or 0)
        pay_type = data.payment_type
        pay_date = date.today()
        last_company = get_or_create_today_company(db)
        client = db.query(Client).filter(Client.id == client_id).first()
        if not client:
            raise ValueError("Client not found")
        acc = db.query(CustomAccount).filter(CustomAccount.id == acc_id).first()
        if not acc:
            raise ValueError("Account not found")
        partner = db.query(Partner).filter(Partner.id == client.partner_id).first()
        if not partner:
            raise ValueError("Partner not found")
        partner.amount_collected = (
            Decimal(partner.amount_collected or 0) + custom_amount
        )
        partner.total_revenue = (
            Decimal(partner.total_revenue or 0) + custom_amount + custom_roi
        )
        partner.outstanding_balance = (
            Decimal(partner.outstanding_balance or 0) - custom_amount - custom_roi
        )
        last_company.closing_balance = (
            Decimal(last_company.closing_balance or 0) + custom_amount + custom_roi
        )
        unpaid_dues = (
            db.query(DuePayment)
            .filter(
                DuePayment.account_id == acc_id,
                func.lower(DuePayment.status).in_(["pending", "overdue"]),
            )
            .order_by(DuePayment.due_date.asc())
            .all()
        )
        remaining_amount = custom_amount
        remaining_roi = custom_roi
        fully_paid_due_ids = []
        for due in unpaid_dues:
            if remaining_amount <= 0 and remaining_roi <= 0:
                break
            t_due_amount = Decimal(due.due_amount or 0)
            t_due_roi = Decimal(due.roi or 0)
            if remaining_amount > 0 and remaining_amount >= t_due_amount:
                remaining_amount -= t_due_amount
                t_due_amount = Decimal("0")
            if remaining_roi > 0 and remaining_roi >= t_due_roi:
                remaining_roi -= t_due_roi
                t_due_roi = Decimal("0")
            if t_due_amount == 0 and t_due_roi == 0:
                due.status = "paid"
                due.payment_date = pay_date
                due.paid_amount = Decimal(due.due_amount or 0)
                fully_paid_due_ids.append(due.id)
                if hasattr(acc, "notes"):
                    existing_notes = acc.notes or ""
                    acc.notes = (
                        existing_notes
                        + f"- Due {float(due.due_amount)} dated {due.due_date} paid fully on {pay_date} by custom payment of {float(custom_amount)}\n"
                    )
        if (acc.category or "").lower() != "chitfund":
            acc.balance = Decimal(acc.balance or 0) - custom_amount
            if acc.balance <= 0:
                acc.balance = Decimal("0")
                acc.status = "paid"
        txn = Transaction(
            client_id=client.id,
            account_id=acc_id,
            amount=custom_amount,
            roi=custom_roi,
            payment_type=pay_type,
            type="invest",
            event_type="Custom Due Payment",
        )
        db.add(txn)
        db.flush()
        if fully_paid_due_ids:
            txn.due_id = fully_paid_due_ids[0]
        if (acc.category or "").lower() == "chitfund":
            effective_tenure = (
                resolve_tenure_months(acc.category, acc.tenure_months) or 20
            )
            count_paid_dues = (
                db.query(DuePayment)
                .filter(
                    DuePayment.account_id == acc_id,
                    func.lower(DuePayment.status) == "paid",
                )
                .count()
            )
            if count_paid_dues >= effective_tenure:
                acc.status = "paid"
        db.commit()
        return CustomTransactionResponse(
            success=True, message="Custom payment processed successfully"
        )
    except Exception as e:
        db.rollback()
        raise ValueError(str(e))


def save_notes(db: Session, data: SaveNotesRequest) -> SaveNotesResponse:
    try:
        acc_id = data.acc_id
        client_id = data.client_id
        notes = (data.notes or "").strip()
        acc = (
            db.query(CustomAccount)
            .filter(CustomAccount.id == acc_id, CustomAccount.client_id == client_id)
            .first()
        )
        if not acc:
            raise ValueError("Account not found")
        acc.notes = notes
        db.commit()
        return SaveNotesResponse(
            success=True, message="Notes saved successfully", notes=notes
        )
    except Exception as e:
        db.rollback()
        raise ValueError(str(e))


def get_due_dashboard_data(
    db: Session, partner_id: Optional[int] = None
) -> DueDashboardResponse:
    """
    Fetch actionable due summary and detailed due list as of today.
    """
    today = date.today()
    due_base_q = (
        db.query(DuePayment)
        .join(Client, DuePayment.client_id == Client.id)
        .filter(DuePayment.due_date <= today)
    )
    if partner_id:
        due_base_q = due_base_q.filter(Client.partner_id == partner_id)
    total_dues_today = due_base_q.count()
    total_paid = due_base_q.filter(func.lower(DuePayment.status) == "paid").count()
    total_unpaid = due_base_q.filter(
        func.lower(DuePayment.status).in_(["pending", "overdue"])
    ).count()
    rows_q = (
        db.query(DuePayment, Client, CustomAccount, Partner)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .outerjoin(Partner, Client.partner_id == Partner.id)
        .filter(
            DuePayment.due_date <= today,
            func.lower(DuePayment.status).in_(["pending", "overdue"]),
        )
        .order_by(DuePayment.due_date.asc())
    )
    if partner_id:
        rows_q = rows_q.filter(Client.partner_id == partner_id)
    rows = rows_q.all()
    due_list = []
    for due, client, account, partner in rows:
        due_list.append(
            DueItemResponse(
                due_id=due.id,
                client_id=client.id,
                client_code=client.code,
                client_name=client.name,
                phone=client.phone,
                account_code=account.code,
                partner_name=partner.name if partner else None,
                category=account.category,
                district=client.permanent_district
                or client.current_district
                or client.permanent_city,
                due_amount=due.due_amount or 0,
                roi=due.roi or 0,
                due_date=due.due_date,
                status=due.status,
            )
        )
    return DueDashboardResponse(
        total_dues_today=total_dues_today,
        total_paid=total_paid,
        total_unpaid=total_unpaid,
        dues=due_list,
    )
