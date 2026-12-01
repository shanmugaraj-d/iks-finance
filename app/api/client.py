from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.dependencies.roles import assert_client_access, require_roles
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.schemas.client import (
    ClientActionRequest,
    ClientActionResponse,
    ClientDocumentResponse,
    ClientKycResponse,
    CompletedAccountsResponse,
    DocumentUploadRequest,
    EditClientRequest,
    EditClientResponse,
    KycStatusUpdateRequest,
    KycLogResponse,
    ViewClientsListResponse,
)
from app.services.client_service import (
    add_client_document,
    delete_client_document,
    edit_client_details,
    get_all_view_clients,
    get_completed_accounts,
    get_client_kyc,
    get_client_kyc_logs,
    handle_client_action,
    replace_client_document,
    submit_client_kyc,
    update_client_kyc_status,
)

router = APIRouter(prefix="/clients", tags=["Clients"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/all", response_model=ViewClientsListResponse)
def get_all_clients_route(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> ViewClientsListResponse:
    """
    Return all clients with their account details.
    """
    try:
        partner_id = (
            current_user.get("partner_id")
            if current_user.get("role") == PARTNER
            else None
        )
        return get_all_view_clients(db=db, partner_id=partner_id)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch clients: {str(e)}"
        )


@router.get("/completed-accounts", response_model=CompletedAccountsResponse)
def get_completed_accounts_route(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> CompletedAccountsResponse:
    partner_id = (
        current_user.get("partner_id") if current_user.get("role") == PARTNER else None
    )
    return get_completed_accounts(db=db, partner_id=partner_id)


@router.get("/{client_id}/kyc", response_model=ClientKycResponse)
def get_client_kyc_route(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientKycResponse:
    assert_client_access(db, current_user, client_id)
    return get_client_kyc(db, client_id)


@router.post("/{client_id}/kyc/documents", response_model=ClientDocumentResponse)
def upload_client_document_route(
    client_id: int,
    payload: DocumentUploadRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientDocumentResponse:
    assert_client_access(db, current_user, client_id)
    return add_client_document(
        db, client_id, payload, current_user.get("user_id"), current_user.get("role")
    )


@router.post(
    "/{client_id}/kyc/documents/{document_id}/replace",
    response_model=ClientDocumentResponse,
)
def replace_client_document_route(
    client_id: int,
    document_id: int,
    payload: DocumentUploadRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientDocumentResponse:
    assert_client_access(db, current_user, client_id)
    return replace_client_document(db, client_id, document_id, payload)


@router.post("/{client_id}/kyc/documents/{document_id}/delete")
def delete_client_document_route(
    client_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
):
    assert_client_access(db, current_user, client_id)
    return delete_client_document(db, client_id, document_id)


@router.post("/{client_id}/kyc/submit", response_model=ClientKycResponse)
def submit_client_kyc_route(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> ClientKycResponse:
    client = assert_client_access(db, current_user, client_id)
    if current_user.get("role") == CLIENT and client.kyc_status in (
        "Verified",
        "Under Review",
    ):
        raise HTTPException(
            status_code=400, detail="KYC is already submitted or verified"
        )
    return submit_client_kyc(db, client_id, current_user.get("user_id"))


@router.get("/{client_id}/kyc/logs", response_model=KycLogResponse)
def get_client_kyc_logs_route(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
) -> KycLogResponse:
    assert_client_access(db, current_user, client_id)
    return get_client_kyc_logs(db, client_id)


@router.post("/{client_id}/kyc/status", response_model=ClientKycResponse)
def update_client_kyc_status_route(
    client_id: int,
    payload: KycStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
) -> ClientKycResponse:
    assert_client_access(db, current_user, client_id)
    return update_client_kyc_status(db, client_id, payload, current_user.get("user_id"))


@router.post("/edit", response_model=EditClientResponse)
def edit_client_route(
    payload: EditClientRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN])),
) -> EditClientResponse:
    """
    Edit client details.
    """
    try:
        return edit_client_details(db=db, payload=payload)
    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to edit client: {str(e)}")


@router.post("/action", response_model=ClientActionResponse)
def client_action_route(
    payload: ClientActionRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN])),
) -> ClientActionResponse:
    """
    Delete or close client account.
    """
    try:
        return handle_client_action(
            db=db,
            payload=payload,
            user_id=int(current_user["user_id"])
            if current_user.get("user_id")
            else None,
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Operation failed: {str(e)}")
