from pydantic import BaseModel
from decimal import Decimal
from typing import Optional, List
from datetime import date, datetime


class PartnerItemResponse(BaseModel):
    partner_id: int
    name: str
    phone: Optional[str] = None
    invested_amount: Decimal = 0
    outstanding_balance: Decimal = 0
    amount_collected: Decimal = 0
    total_revenue: Decimal = 0
    loss: Decimal = 0
    date: Optional[datetime] = None


class PartnersListResponse(BaseModel):
    partners: List[PartnerItemResponse]


class FunderDetailsRequest(BaseModel):
    start: date
    end: date
    funder_id: int


# --- CLIENT ---
class ClientMini(BaseModel):
    client_id: int
    name: str
    phone: Optional[str] = None


# --- ACCOUNT ---
class AccountMini(BaseModel):
    account_id: int
    category: Optional[str]
    amount: Optional[Decimal]
    balance: Optional[Decimal]
    status: str
    date: date


# --- DUE ---
class DueMini(BaseModel):
    due_id: int
    due_amount: Decimal
    roi: Decimal
    due_date: date
    status: str


# --- COMBINED ---
class ClientAccountItem(BaseModel):
    client: Optional[ClientMini]
    account: AccountMini


class DueCombinedItem(BaseModel):
    due: DueMini
    account: Optional[AccountMini]
    client: Optional[ClientMini]


class FunderDetailsResponse(BaseModel):
    success: bool
    clients: List[ClientAccountItem]
    dues: List[DueCombinedItem]
