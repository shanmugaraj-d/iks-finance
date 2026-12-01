from datetime import date
from typing import Optional
from app.models.models import Partner
from app.schemas.due import (
    CustomTransactionRequest,
    CustomTransactionResponse,
    PayDueRequest,
    PayDueResponse,
)
from app.schemas.partner import (
    FunderDetailsRequest,
    FunderDetailsResponse,
    PartnersListResponse,
)
from app.schemas.payment import InvestWithdrawRequest, InvestWithdrawResponse
from app.services.partner import get_all_partners, get_funder_clients_dues
from app.services.payment_service import invert_withdraw_payment
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.database.session import get_db
from app.dependencies.roles import (
    assert_account_access,
    assert_client_access,
    assert_partner_access,
    require_roles,
)
from app.schemas.reports_schema import (
    ClientListResponse,
    ClientProfileResponse,
    ClientSearchResponse,
    ClientTransactionHistoryResponse,
    DueDashboardResponse,
    DueReminderRequest,
    DueReminderResponse,
    DuePaymentsResponse,
    GeneralReportResponse,
    GeneralReportSummaryResponse,
    ReportType,
    SaveNotesRequest,
    SaveNotesResponse,
)
from app.services.notification_service import send_due_reminders
from app.services.reports_service import (
    get_client_search_list,
    custom_transaction,
    get_client_profile,
    get_client_transaction_history,
    get_due_dashboard_data,
    get_general_report,
    get_general_report_summary,
    pay_due,
    save_notes,
)

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/general", response_model=GeneralReportResponse)
def general_report(
    start_date: date = Query(..., description="Report start date (YYYY-MM-DD)"),
    end_date: date = Query(..., description="Report end date (YYYY-MM-DD)"),
    report_type: ReportType = Query(
        default=ReportType.general, description="Filter by account category"
    ),
    section: Optional[str] = Query(
        default=None, description="Optional visible report section to load"
    ),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> GeneralReportResponse:
    if start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date must be before end_date",
        )
    partner_id = None
    if current_user.get("role") == PARTNER and current_user.get("partner_id"):
        partner_id = int(current_user["partner_id"])
    return get_general_report(
        db=db,
        start_date=start_date,
        end_date=end_date,
        report_type=report_type,
        partner_id=partner_id,
        section=section,
    )


@router.get("/clients", response_model=ClientSearchResponse)
def search_clients(
    search: Optional[str] = Query(
        default=None, description="Search by client name or code"
    ),
    partner_id: Optional[int] = Query(default=None, description="Filter by partner"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> ClientSearchResponse:
    """
    Lightweight client search for dropdown / autocomplete.
    Returns only client_id, name, and client_code.
    """
    role = current_user.get("role")
    jwt_partner_id = current_user.get("partner_id")
    if role == PARTNER and jwt_partner_id:
        partner_id = jwt_partner_id
    return get_client_search_list(db=db, search=search, partner_id=partner_id)


@router.get("/clients/{client_id}", response_model=ClientProfileResponse)
def client_profile(
    client_id: int,
    account_id: Optional[int] = Query(
        default=None, description="Show data for specific account"
    ),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientProfileResponse:
    """
    Client Profile page.
    Returns:
    - Client Details card (left)
    - Payment Overview donut chart data (right)
    - Dues table
    - Borrow history (for chitfund accounts)
    - Delay chart data (month vs days late)

    CLIENT role: can only view their own profile.
    PARTNER role: can only view clients mapped to them.
    ADMIN: can view any client.
    """
    assert_client_access(db, current_user, client_id)
    if account_id is not None:
        assert_account_access(db, current_user, account_id, client_id)
    role = current_user.get("role")
    jwt_client_id = current_user.get("client_id")
    jwt_partner_id = current_user.get("partner_id")
    if role == CLIENT and jwt_client_id != client_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Clients can only view their own profile",
        )
    try:
        profile = get_client_profile(db=db, client_id=client_id, account_id=account_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    if role == PARTNER and jwt_partner_id:
        from app.models.models import Client as ClientModel

        client_orm = db.query(ClientModel).filter(ClientModel.id == client_id).first()
        if not client_orm or int(client_orm.partner_id or 0) != int(jwt_partner_id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Partners can only view their own clients",
            )
    return profile


@router.get(
    "/clients/{client_id}/transactions", response_model=ClientTransactionHistoryResponse
)
def client_transaction_history(
    client_id: int,
    account_id: Optional[int] = Query(default=None, description="Filter by account"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientTransactionHistoryResponse:
    assert_client_access(db, current_user, client_id)
    if account_id is not None:
        assert_account_access(db, current_user, account_id, client_id)
    try:
        return get_client_transaction_history(
            db=db, client_id=client_id, account_id=account_id
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/pay", response_model=PayDueResponse)
def pay_due_route(
    payload: PayDueRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> PayDueResponse:
    try:
        assert_account_access(db, current_user, payload.acc_id, payload.client_id)
        return pay_due(db=db, data=payload)
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")


@router.post("/custom-transaction", response_model=CustomTransactionResponse)
def custom_transaction_route(
    payload: CustomTransactionRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> CustomTransactionResponse:
    try:
        assert_account_access(db, current_user, payload.acc_id, payload.client_id)
        return custom_transaction(db=db, data=payload)
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="Internal server error")


@router.post("/save-notes", response_model=SaveNotesResponse)
def save_notes_route(
    payload: SaveNotesRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> SaveNotesResponse:
    try:
        assert_account_access(db, current_user, payload.acc_id, payload.client_id)
        return save_notes(db=db, data=payload)
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/partners/all", response_model=PartnersListResponse)
def get_all_partners_route(
    db: Session = Depends(get_db), current_user: dict = Depends(require_roles([ADMIN]))
) -> PartnersListResponse:
    """
    Return all partners with financial details.
    """
    try:
        return get_all_partners(db=db)
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to fetch partners")


@router.post("/partners/funder-details", response_model=FunderDetailsResponse)
def funder_details_route(
    payload: FunderDetailsRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
):
    try:
        assert_partner_access(current_user, payload.funder_id)
        return get_funder_clients_dues(db=db, data=payload)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/general-report-summary", response_model=GeneralReportSummaryResponse)
def general_report_summary(
    start_date: date = Query(...),
    end_date: date = Query(...),
    report_type: ReportType = Query(
        default=ReportType.general, description="Filter summary by account category"
    ),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> GeneralReportSummaryResponse:
    role = current_user.get("role")
    jwt_partner_id = current_user.get("partner_id")
    partner_id = None
    if role == PARTNER and jwt_partner_id:
        partner_id = int(jwt_partner_id)
    return get_general_report_summary(
        db=db,
        start_date=start_date,
        end_date=end_date,
        report_type=report_type,
        partner_id=partner_id,
    )


@router.post("/manual-transaction", response_model=InvestWithdrawResponse)
def manual_transaction_route(
    payload: InvestWithdrawRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN])),
):
    try:
        return invert_withdraw_payment(db, payload)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="Internal server error")


@router.get("/dashboard", response_model=DueDashboardResponse)
def get_due_dashboard_route(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> DueDashboardResponse:
    """
    Return due payment summary and due details list.
    """
    try:
        partner_id = (
            current_user.get("partner_id")
            if current_user.get("role") == PARTNER
            else None
        )
        return get_due_dashboard_data(db=db, partner_id=partner_id)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch due dashboard: {str(e)}"
        )


@router.post("/due-reminders/send", response_model=DueReminderResponse)
def send_due_reminders_route(
    payload: DueReminderRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> DueReminderResponse:
    partner_id = (
        current_user.get("partner_id")
        if current_user.get("role") == PARTNER
        else payload.partner_id
    )
    return send_due_reminders(
        db=db, payload=payload, partner_id=int(partner_id) if partner_id else None
    )
