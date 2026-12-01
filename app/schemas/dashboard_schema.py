from app.schemas.borrow import RecentBorrowItem
from app.schemas.due import RecentDuePaidItem
from pydantic import BaseModel
from decimal import Decimal
from datetime import date
from typing import List, Optional


class OpeningClosingBalance(BaseModel):
    opening_balance: Decimal  # sum of all principal_amount (deployed capital)
    closing_balance: Decimal  # sum of all current balances


class TodayTransaction(BaseModel):
    client_name: str
    client_id: Optional[int] = None
    account_code: Optional[str] = None
    category: Optional[str] = None
    amount: Decimal
    interest_amount: Decimal
    payment_type: str
    event_type: Optional[str] = None
    type: Optional[str] = None
    created_at: date


class DashboardSummary(BaseModel):
    new_clients_today: Decimal  # sum of all principal_amount across active accounts
    loan_given_today: Decimal  # sum of principal_amount where category='loan'
    dues_collected_count_today: Decimal  # sum of paid_amount across all due_payments
    dues_collected_amount_today: (
        Decimal  # total_amount - loan_given (funds not yet deployed)
    )
    borrowed_amount_today: Decimal  # accounts with status != 'active' and balance > 0
    today_trx: List[TodayTransaction]


class UnpaidDueItem(BaseModel):
    client_name: str
    client_id: int
    client_code: str
    account_code: str
    category: str
    due_amount: Decimal
    interest_amount: Decimal
    due_date: date
    status: str


class newClientsItem(BaseModel):
    name: str  # e.g. "2025-01"
    date: date
    amount: int
    category: str
    client_id: int
    account_code: str


class DefaulterItem(BaseModel):
    client_id: int
    client_name: str
    client_code: str
    mobile: Optional[str]
    partner_name: Optional[str]
    category: str
    account_code: str
    unpaid_due_count: int


class DashboardResponse(BaseModel):
    summary: DashboardSummary
    balance: OpeningClosingBalance
    today_transactions: List[TodayTransaction]
    recent_borrows: List[RecentBorrowItem]
    newClients: List[newClientsItem]
    defaulters: List[DefaulterItem]
    paid_dues: List[RecentDuePaidItem]
