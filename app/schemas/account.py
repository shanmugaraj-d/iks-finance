from pydantic import BaseModel
from datetime import date
from typing import Optional


class AccountCreateRequest(BaseModel):
    client_id: int
    category: str
    principal_amount: float
    roi: Optional[float] = None
    tenure_months: Optional[int] = None
    start_date: date
