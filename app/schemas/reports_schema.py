from pydantic import BaseModel
from decimal import Decimal
from datetime import date, datetime
from typing import List, Optional
from enum import Enum


class ReportType(str, Enum):
    general = "general"
    finance = "finance"
    loan = "loan"
    chitfund = "chitfund"


class RecentTransactionItem(BaseModel):
    client_name: str
    client_id: Optional[int] = None
    client_code: Optional[str] = "-"
    account_id: Optional[int] = None
    account_code: Optional[str] = "-"
    category: Optional[str] = "Manual"
    amount: Decimal
    roi: Decimal = Decimal("0")
    total_amount: Decimal
    payment_type: Optional[str] = None
    event_type: Optional[str] = None
    type: Optional[str] = None
    created_at: date


class NewClientItem(BaseModel):
    client_id: int
    client_code: str
    client_name: str
    phone: Optional[str]
    partner_name: Optional[str]
    account_code: str
    category: str
    principal_amount: Decimal
    roi: Decimal
    start_date: Optional[date]
    created_at: date


class UnpaidDueReportItem(BaseModel):
    client_name: str
    client_id: int
    client_code: str
    account_code: str
    category: str
    due_amount: Decimal
    roi: Decimal
    total_due: Decimal
    due_date: date
    status: str


class BalanceSheetItem(BaseModel):
    client_name: str
    client_id: int
    client_code: str
    account_code: str
    category: str
    due_amount: Decimal
    roi: Decimal
    total_amount: Decimal
    due_date: date
    payment_date: Optional[date]
    status: str


class DueStatsSummary(BaseModel):
    generated_count: int
    generated_amount: Decimal
    generated_paid_count: int
    generated_paid_amount: Decimal
    generated_unpaid_count: int
    generated_unpaid_amount: Decimal
    other_paid_count: int
    other_paid_amount: Decimal


class GeneralReportSummaryResponse(BaseModel):
    withdraw: Decimal
    finance_loan_amount: Decimal
    borrowed_amount: Decimal
    manual_withdraw: Decimal
    dues_paid: Decimal
    manual_invest: Decimal
    invest: Decimal
    due_stats: DueStatsSummary


class GeneralReportResponse(BaseModel):
    recent_transactions: List[RecentTransactionItem]
    new_clients: List[NewClientItem]
    unpaid_dues: List[UnpaidDueReportItem]
    balance_sheet: List[BalanceSheetItem]
    start_date: date
    end_date: date
    report_type: ReportType


class ClientDueItem(BaseModel):
    due_id: int
    account_code: str
    category: str
    due_amount: Decimal
    roi: Decimal
    due_date: date
    payment_date: Optional[date]
    status: str
    paid_amount: Decimal


class BorrowHistoryItem(BaseModel):
    borrow_id: int
    account_code: str
    total_borrowable: Decimal
    borrowed_amount: Decimal
    balance_amount: Optional[Decimal]
    updated_at: date


class DelayChartPoint(BaseModel):
    month: str
    delay_days: int


class AccountSummary(BaseModel):
    account_id: int
    account_code: str
    category: str
    principal_amount: Decimal
    balance: Decimal
    roi: Decimal
    tenure_months: Optional[int] = None
    due_amount: Decimal = Decimal("0")
    total_dues_count: int = 0
    status: str
    start_date: Optional[date]
    paid_amount: Decimal
    payment_percent: int


class ClientInfo(BaseModel):
    client_id: int
    client_code: str
    client_name: str
    phone: Optional[str]
    partner_name: Optional[str]
    is_active: bool
    cibil_score: int = 650
    cibil_status: str = "New"
    cibil_reason: str = ""


class SimpleAccount(BaseModel):
    account_id: int
    account_code: str


class ClientProfileResponse(BaseModel):
    client: ClientInfo
    accounts: List[SimpleAccount]
    account: AccountSummary
    dues: List[ClientDueItem]
    borrow_history: List[BorrowHistoryItem]
    delay_chart: List[DelayChartPoint]
    paid_count: int
    unpaid_count: int
    month_trend: List[str]
    delay_trend: List[int]
    cibil: dict


class ClientTransactionHistoryItem(BaseModel):
    transaction_id: int
    client_id: Optional[int] = None
    client_name: Optional[str] = None
    client_code: Optional[str] = None
    account_id: Optional[int] = None
    account_code: Optional[str] = None
    category: Optional[str] = None
    due_id: Optional[int] = None
    type: str
    event_type: Optional[str] = None
    payment_type: Optional[str] = None
    amount: Decimal
    roi: Decimal = Decimal("0")
    total_amount: Decimal
    status: str
    created_at: datetime


class ClientTransactionHistoryResponse(BaseModel):
    transactions: List[ClientTransactionHistoryItem]
    total: int


class ClientListItem(BaseModel):
    client_id: int
    client_code: str
    name: str
    phone: Optional[str]
    partner_id: Optional[int]
    partner_name: Optional[str]
    account_code: Optional[str]
    category: Optional[str]
    principal_amount: Decimal
    balance: Decimal
    roi: Decimal
    notes: Optional[str]
    borrowed_amount: Optional[Decimal]
    status: str
    start_date: Optional[date]


class ClientListResponse(BaseModel):
    clients: List[ClientListItem]
    total: int


class ClientSearchItem(BaseModel):
    client_id: int
    name: str
    client_code: str


class ClientSearchResponse(BaseModel):
    clients: List[ClientSearchItem]
    total: int


class DuePaymentSummary(BaseModel):
    total_due_amount: Decimal
    overdue_accounts: int
    today_due_payments: int


class DuePaymentItem(BaseModel):
    due_id: int
    client_name: str
    client_id: int
    client_code: str
    partner_id: Optional[int]
    partner_name: Optional[str]
    account_code: str
    category: str
    principal_amount: Decimal
    paid_amount: Decimal
    due_amount: Decimal
    due_date: date
    payment_date: Optional[date]
    status: str


class DuePaymentsResponse(BaseModel):
    summary: DuePaymentSummary
    dues: List[DuePaymentItem]
    as_of_date: date


class SaveNotesRequest(BaseModel):
    client_id: int
    acc_id: int
    notes: Optional[str] = ""


class SaveNotesResponse(BaseModel):
    success: bool
    message: str
    notes: str


class DueItemResponse(BaseModel):
    due_id: int
    client_id: int
    client_code: Optional[str] = None
    client_name: str
    phone: Optional[str] = None
    account_code: str
    partner_name: Optional[str] = None
    category: Optional[str] = None
    district: Optional[str] = None
    due_amount: Decimal = 0
    roi: Decimal = 0
    due_date: date
    status: str


class DueDashboardResponse(BaseModel):
    total_dues_today: int
    total_paid: int
    total_unpaid: int
    dues: List[DueItemResponse]


class DueReminderRequest(BaseModel):
    channels: List[str] = ["sms"]
    due_before: Optional[date] = None
    partner_id: Optional[int] = None
    dry_run: bool = False


class DueReminderResult(BaseModel):
    due_id: int
    client_name: str
    phone: Optional[str] = None
    channel: str
    status: str
    message: str


class DueReminderResponse(BaseModel):
    total_candidates: int
    attempted: int
    sent: int
    skipped: int
    in_app_created: int = 0
    results: List[DueReminderResult]
