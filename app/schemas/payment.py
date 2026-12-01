from decimal import Decimal
from typing import Optional
from datetime import date
from pydantic import BaseModel


class PayDueRequest(BaseModel):
    due_id: int
    payment_mode: str


class LoanPrincipalPaymentRequest(BaseModel):
    account_id: int
    amount: float
    payment_type: str


class PaymentResponse(BaseModel):
    transaction_id: int
    message: str


class InvestWithdrawRequest(BaseModel):
    name: str
    payment_type: str
    amount: Decimal
    date: date
    note: Optional[str] = ""
    invest_type: str  # "1" => invest, else withdraw


class InvestWithdrawResponse(BaseModel):
    success: bool
    message: str
    transaction_id: int
