from decimal import Decimal
from datetime import date, datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.database.session import get_db
from app.dependencies.roles import require_roles
from app.models.models import ApplicationRequest, Client, Notification
from app.services.account_service import create_account_with_emi
from app.services.cibil_service import CIBIL_APPROVAL_THRESHOLD, calculate_cibil_score

router = APIRouter(tags=["Notifications"])


class ApplicationRequestCreate(BaseModel):
    request_type: str
    amount: Optional[Decimal] = None
    tenure_months: Optional[int] = Field(default=None, ge=1, le=240)
    notes: Optional[str] = None


class ApplicationRequestReject(BaseModel):
    reason: str


def _request_to_dict(item: ApplicationRequest, db: Session):
    client = item.client
    partner = item.partner
    score = calculate_cibil_score(db, item.client_id)
    return {
        "id": item.id,
        "client_id": item.client_id,
        "client_code": client.code if client else None,
        "client_name": client.name if client else None,
        "phone": client.phone if client else None,
        "partner_id": item.partner_id,
        "partner_name": partner.name if partner else None,
        "request_type": item.request_type,
        "amount": item.amount,
        "tenure_months": item.tenure_months,
        "notes": item.notes,
        "status": item.status,
        "rejection_reason": item.rejection_reason,
        "reviewed_at": item.reviewed_at,
        "created_at": item.created_at,
        "cibil": score,
    }


def _notification_to_dict(notification: Notification):
    return {
        "id": notification.id,
        "title": notification.title,
        "message": notification.message,
        "category": notification.category,
        "client_id": notification.recipient_client_id,
        "application_request_id": notification.application_request_id,
        "due_id": notification.due_id,
        "is_read": notification.is_read,
        "created_at": notification.created_at,
    }


def _assert_request_access(item: ApplicationRequest, current_user: dict):
    role = current_user.get("role")
    if role == ADMIN:
        return None
    if role == PARTNER and int(item.partner_id or 0) == int(
        current_user.get("partner_id") or 0
    ):
        return None
    if role == CLIENT and int(item.client_id or 0) == int(
        current_user.get("client_id") or 0
    ):
        return None
    raise HTTPException(status_code=403, detail="Forbidden")


@router.get("/notifications")
def list_notifications(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
):
    role = current_user.get("role")
    query = db.query(Notification)
    if role == ADMIN:
        query = query.filter(Notification.recipient_role == ADMIN)
    elif role == PARTNER:
        query = query.filter(
            Notification.recipient_role == PARTNER,
            Notification.recipient_partner_id == current_user.get("partner_id"),
        )
    elif role == CLIENT:
        query = query.filter(
            Notification.recipient_role == CLIENT,
            Notification.recipient_client_id == current_user.get("client_id"),
        )
    else:
        raise HTTPException(status_code=403, detail="Forbidden")
    if role in {ADMIN, PARTNER}:
        query = query.outerjoin(
            ApplicationRequest,
            Notification.application_request_id == ApplicationRequest.id,
        ).filter(
            (Notification.category != "application_request")
            | (Notification.application_request_id == None)
            | (ApplicationRequest.status == "pending")
        )
        query = query.outerjoin(
            Client, Notification.recipient_client_id == Client.id
        ).filter(
            (Notification.category != "kyc")
            | (Notification.recipient_client_id == None)
            | Client.kyc_status.in_(["Submitted", "Under Review"])
        )
    notifications = query.order_by(Notification.created_at.desc()).limit(50).all()
    unread_count = sum((1 for item in notifications if not item.is_read))
    return {
        "unread_count": unread_count,
        "notifications": [_notification_to_dict(item) for item in notifications],
    }


@router.post("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
):
    notification = (
        db.query(Notification).filter(Notification.id == notification_id).first()
    )
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    role = current_user.get("role")
    allowed = (
        role == ADMIN
        and notification.recipient_role == ADMIN
        or (
            role == PARTNER
            and notification.recipient_role == PARTNER
            and (notification.recipient_partner_id == current_user.get("partner_id"))
        )
        or (
            role == CLIENT
            and notification.recipient_role == CLIENT
            and (notification.recipient_client_id == current_user.get("client_id"))
        )
    )
    if not allowed:
        raise HTTPException(status_code=403, detail="Forbidden")
    notification.is_read = True
    db.commit()
    return {"success": True}


@router.post("/application-requests")
def create_application_request(
    payload: ApplicationRequestCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([CLIENT])),
):
    request_type = (payload.request_type or "").strip().lower()
    if request_type not in {"loan", "finance", "chitfund"}:
        raise HTTPException(status_code=400, detail="Invalid request type")
    client_id = current_user.get("client_id")
    client = (
        db.query(Client)
        .filter(Client.id == client_id, Client.is_active == True)
        .with_for_update()
        .first()
    )
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    application_request = ApplicationRequest(
        client_id=client.id,
        partner_id=client.partner_id,
        request_type=request_type,
        amount=payload.amount,
        tenure_months=payload.tenure_months,
        notes=(payload.notes or "").strip() or None,
    )
    db.add(application_request)
    db.flush()
    title = "New application request"
    amount_text = f" for ₹{payload.amount}" if payload.amount else ""
    message = f"{client.name} requested {request_type}{amount_text}."
    db.add(
        Notification(
            title=title,
            message=message,
            category="application_request",
            recipient_role=ADMIN,
            application_request_id=application_request.id,
        )
    )
    if client.partner_id:
        db.add(
            Notification(
                title=title,
                message=message,
                category="application_request",
                recipient_role=PARTNER,
                recipient_partner_id=client.partner_id,
                application_request_id=application_request.id,
            )
        )
    db.add(
        Notification(
            title="Application request submitted",
            message=f"Your {request_type} request was submitted.",
            category="application_request",
            recipient_role=CLIENT,
            recipient_client_id=client.id,
            application_request_id=application_request.id,
        )
    )
    db.commit()
    return {
        "success": True,
        "request_id": application_request.id,
        "message": "Application request submitted",
    }


@router.get("/application-requests")
def list_application_requests(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
):
    role = current_user.get("role")
    query = db.query(ApplicationRequest)
    if role == PARTNER:
        query = query.filter(
            ApplicationRequest.partner_id == current_user.get("partner_id")
        )
    elif role == CLIENT:
        query = query.filter(
            ApplicationRequest.client_id == current_user.get("client_id")
        )
    elif role != ADMIN:
        raise HTTPException(status_code=403, detail="Forbidden")
    requests = query.order_by(ApplicationRequest.created_at.desc()).all()
    return {"requests": [_request_to_dict(item, db) for item in requests]}


@router.get("/application-requests/{request_id}")
def get_application_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER, CLIENT])),
):
    item = (
        db.query(ApplicationRequest).filter(ApplicationRequest.id == request_id).first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Application request not found")
    _assert_request_access(item, current_user)
    return {"request": _request_to_dict(item, db)}


@router.post("/application-requests/{request_id}/approve")
def approve_application_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
):
    if db.get_bind().dialect.name == "postgresql":
        # Use the same lock ordering as client assignment and account creation.
        db.execute(text("SELECT pg_advisory_xact_lock(7041635)"))
    item = (
        db.query(ApplicationRequest)
        .filter(ApplicationRequest.id == request_id)
        .with_for_update()
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Application request not found")
    _assert_request_access(item, current_user)
    if item.status != "pending":
        raise HTTPException(
            status_code=400, detail="Only pending requests can be approved"
        )
    if not item.partner_id:
        raise HTTPException(
            409,
            "Assign the client a partner in Create Client before approving this request.",
        )
    if not item.amount or item.amount <= 0:
        raise HTTPException(
            status_code=400, detail="Requested amount is required before approval"
        )
    score = calculate_cibil_score(db, item.client_id)
    if score["score"] < CIBIL_APPROVAL_THRESHOLD:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot approve: CIBIL score {score['score']} is below threshold {CIBIL_APPROVAL_THRESHOLD}. Reject with reason.",
        )
    roi = Decimal("0") if item.request_type == "chitfund" else Decimal("0.2")
    account = create_account_with_emi(
        db=db,
        client_id=item.client_id,
        category=item.request_type,
        principal_amount=float(item.amount),
        roi=float(roi),
        start_date=date.today(),
        partner_id=item.partner_id,
        tenure_months=item.tenure_months,
        commit=False,
    )
    item.status = "approved"
    item.reviewed_by_user_id = (
        int(current_user["user_id"]) if current_user.get("user_id") else None
    )
    item.reviewed_at = datetime.now()
    db.add(
        Notification(
            title="Application approved",
            message=f"Your {item.request_type} request was approved. Account {account.code} was created.",
            category="application_request",
            recipient_role=CLIENT,
            recipient_client_id=item.client_id,
            application_request_id=item.id,
        )
    )
    db.commit()
    return {
        "success": True,
        "message": "Application approved",
        "account_code": account.code,
    }


@router.post("/application-requests/{request_id}/reject")
def reject_application_request(
    request_id: int,
    payload: ApplicationRequestReject,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles([ADMIN, PARTNER])),
):
    reason = (payload.reason or "").strip()
    if len(reason) < 5:
        raise HTTPException(
            status_code=400, detail="Rejection reason must be at least 5 characters"
        )
    item = (
        db.query(ApplicationRequest)
        .filter(ApplicationRequest.id == request_id)
        .with_for_update()
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Application request not found")
    _assert_request_access(item, current_user)
    if item.status != "pending":
        raise HTTPException(
            status_code=400, detail="Only pending requests can be rejected"
        )
    item.status = "rejected"
    item.rejection_reason = reason
    item.reviewed_by_user_id = (
        int(current_user["user_id"]) if current_user.get("user_id") else None
    )
    item.reviewed_at = datetime.now()
    db.add(
        Notification(
            title="Application rejected",
            message=f"Your {item.request_type} request was rejected. Reason: {reason}",
            category="application_request",
            recipient_role=CLIENT,
            recipient_client_id=item.client_id,
            application_request_id=item.id,
        )
    )
    db.commit()
    return {"success": True, "message": "Application rejected"}
