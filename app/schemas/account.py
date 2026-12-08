from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class AccountCreateRequest(BaseModel):
    client_id: int
    category: str
    principal_amount: float
    roi: Optional[float] = None
    tenure_months: Optional[int] = Field(default=None, ge=1, le=240)
    start_date: date
