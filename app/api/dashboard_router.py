"""
app/api/dashboard.py
Router for the admin dashboard page.
Calls: dashboard_service only.
Access: ADMIN only (partner/client have no dashboard).
"""

import calendar
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.roles import require_roles
from app.constants.roles import ADMIN, PARTNER
from app.schemas.dashboard_schema import DashboardResponse
from app.services.dashboard_service import get_dashboard_data

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def _default_date_range() -> tuple[date, date]:
    """Default to current calendar month."""
    today = date.today()
    start = date(today.year, today.month, 1)
    last_day = calendar.monthrange(today.year, today.month)[1]
    end = date(today.year, today.month, last_day)
    return start, end


@router.get("", response_model=DashboardResponse)
def dashboard(
    start_date: Optional[date] = Query(
        default=None, description="Filter start date (YYYY-MM-DD)"
    ),
    end_date: Optional[date] = Query(
        default=None, description="Filter end date (YYYY-MM-DD)"
    ),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> DashboardResponse:
    """
    Returns all data needed for the admin dashboard:
    - Summary cards (total amount, loan given, amount recovered, available fund, pending clients)
    - Opening vs closing balance (for bar chart)
    - Today's transactions
    - Unpaid dues within date range (for Dues Overview chart and Unpaid Dues list)
    - Month-wise dues overview (paid vs unpaid counts and amounts)
    - Defaulters (clients with 2+ unpaid dues on an account)
    """
    if not start_date or not end_date:
        start_date, end_date = _default_date_range()

    partner_id = None
    if current_user.get("role") == PARTNER and current_user.get("partner_id"):
        partner_id = int(current_user["partner_id"])

    return get_dashboard_data(
        db=db, start_date=start_date, end_date=end_date, partner_id=partner_id
    )
