from pydantic import BaseModel, ConfigDict
from datetime import date
from decimal import Decimal


class DueResponse(BaseModel):
    id: int
    due_amount: Decimal
    paid_amount: Decimal | None
    due_date: date
    status: str

    model_config = ConfigDict(from_attributes=True)


class RecentDuePaidItem(BaseModel):
    name: str
    date: date
    due_amount: int
    roi: int
    paid_amount: int
    category: str
    client_id: int
    account_code: str
    status: str


class PayDueRequest(BaseModel):
    client_id: int
    acc_id: int
    due_date: date
    payment_type: str


class PayDueResponse(BaseModel):
    success: bool
    message: str


class CustomTransactionRequest(BaseModel):
    client_id: int
    acc_id: int
    amount: Decimal
    roi: Decimal = 0
    payment_type: str


class CustomTransactionResponse(BaseModel):
    success: bool
    message: str
