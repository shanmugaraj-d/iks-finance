from decimal import Decimal

from pydantic import BaseModel
from datetime import date


class BorrowUpdateRequest(BaseModel):
    account_id: int
    borrow_amount: float


class RecentBorrowItem(BaseModel):
    name: str
    date: date
    borrowed_amount: int
    total_borrowable: int
    balance_amount: int
    category: str
    client_id: int
    account_code: str


class BorrowAmountRequest(BaseModel):
    client_id: int
    acc_id: int
    amount: Decimal
    payment_type: str


class BorrowAmountResponse(BaseModel):
    success: bool
    message: str
