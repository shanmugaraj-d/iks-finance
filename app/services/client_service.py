from datetime import date
from decimal import Decimal
import random, string
import secrets
from typing import Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.schemas.client import (
    ClientActionRequest,
    ClientActionResponse,
    CompletedAccountItem,
    CompletedAccountSummary,
    CompletedAccountsResponse,
    ClientDocumentResponse,
    ClientKycResponse,
    KycLogItem,
    KycLogResponse,
    DocumentUploadRequest,
    EditClientRequest,
    EditClientResponse,
    KycStatusUpdateRequest,
    ViewClientItemResponse,
    ViewClientsListResponse,
)
from fastapi import HTTPException
from app.constants.roles import ADMIN, CLIENT as CLIENT_ROLE, PARTNER as PARTNER_ROLE
from app.models.models import (
    AuditLog,
    BorrowAmount,
    Client,
    ClientCoApplicant,
    ClientDocument,
    CustomAccount,
    DuePayment,
    KycLog,
    Notification,
    Partner,
)
from app.models.models import User
from app.core.security import hash_password
from app.integrations.sms.provider import send_client_credentials_sms
from app.utils.file_storage import save_data_url
from app.services.account_service import (
    resolve_account_due_amount,
    resolve_tenure_months,
)
from app.services.cibil_service import calculate_cibil_score


def _add_kyc_log(
    db: Session,
    client_id: int,
    action: str,
    status: str,
    message: str,
    user_id: Optional[int] = None,
):
    db.add(
        KycLog(
            client_id=client_id,
            actor_user_id=user_id,
            action=action,
            status=status,
            message=message,
        )
    )


def _notify_client_kyc(db: Session, client: Client, title: str, message: str):
    db.add(
        Notification(
            title=title,
            message=message,
            category="kyc",
            recipient_role=CLIENT_ROLE,
            recipient_client_id=client.id,
        )
    )


def _notify_reviewers_kyc(db: Session, client: Client, title: str, message: str):
    db.add(
        Notification(
            title=title,
            message=message,
            category="kyc",
            recipient_role=ADMIN,
            recipient_client_id=client.id,
        )
    )
    if client.partner_id:
        db.add(
            Notification(
                title=title,
                message=message,
                category="kyc",
                recipient_role=PARTNER_ROLE,
                recipient_partner_id=client.partner_id,
                recipient_client_id=client.id,
            )
        )
        return None


def generate_client_code(db: Session):
    last = db.query(Client).order_by(Client.id.desc()).first()
    if not last:
        return "CCLNT0001"
    num = int(last.code.replace("CCLNT", "")) + 1
    return f"CCLNT{num:04d}"


def generate_temp_password(length=8):
    return "".join(random.choices(string.ascii_letters + string.digits, k=length))


def get_all_view_clients(
    db: Session, partner_id: Optional[int] = None
) -> ViewClientsListResponse:
    """
    Return all clients with their custom account details in flattened format.
    """
    query = (
        db.query(Client, CustomAccount, Partner)
        .join(CustomAccount, CustomAccount.client_id == Client.id)
        .outerjoin(Partner, Partner.id == Client.partner_id)
    )
    if partner_id:
        query = query.filter(Client.partner_id == partner_id)
    rows = query.order_by(Client.created_at.desc()).all()
    result = []
    sno = 0
    for client, acc, partner in rows:
        sno += 1
        cibil = calculate_cibil_score(db, client.id)
        result.append(
            ViewClientItemResponse(
                sno=sno,
                client_id=client.id,
                client_code=client.code,
                name=client.name,
                mobile=client.phone,
                phone=client.phone,
                alternate_phone=client.alternate_phone,
                email=client.email,
                pan_number=client.pan_number,
                aadhaar_number=client.aadhaar_number,
                city=client.permanent_city,
                district=client.permanent_district or client.permanent_city,
                state=client.permanent_state,
                kyc_status=client.kyc_status or "Not Started",
                partner_id=client.partner_id,
                partner_name=partner.name if partner else None,
                account_id=acc.id,
                account_code=acc.code,
                category=acc.category,
                principal_amount=acc.principal_amount or 0,
                balance=acc.balance or 0,
                roi=acc.roi or 0,
                tenure_months=resolve_tenure_months(acc.category, acc.tenure_months),
                due_amount=resolve_account_due_amount(db, acc),
                start_date=acc.start_date,
                interval="Monthly",
                due="Yes" if (acc.balance or 0) > 0 else "No",
                status=acc.status,
                created_at=client.created_at,
                cibil_score=cibil["score"],
                cibil_status=cibil["status"],
            )
        )
    return ViewClientsListResponse(clients=result)


def get_completed_accounts(
    db: Session, partner_id: Optional[int] = None
) -> CompletedAccountsResponse:
    query = (
        db.query(Client, CustomAccount, Partner)
        .join(CustomAccount, CustomAccount.client_id == Client.id)
        .outerjoin(Partner, Partner.id == Client.partner_id)
        .filter(func.lower(CustomAccount.status).in_(["closed"]))
        .order_by(CustomAccount.created_at.desc())
    )
    if partner_id:
        query = query.filter(Client.partner_id == partner_id)
    rows = query.all()
    accounts = []
    by_category = {}
    by_month = {}
    total_principal = Decimal("0")
    total_balance = Decimal("0")
    for client, account, partner in rows:
        principal = Decimal(account.principal_amount or 0)
        balance = Decimal(account.balance or 0)
        total_principal += principal
        total_balance += balance
        category = account.category or "unknown"
        month_key = (
            account.created_at.strftime("%Y-%m") if account.created_at else "unknown"
        )
        by_category[category] = by_category.get(category, 0) + 1
        by_month[month_key] = by_month.get(month_key, 0) + 1
        accounts.append(
            CompletedAccountItem(
                client_id=client.id,
                client_code=client.code,
                client_name=client.name,
                phone=client.phone,
                partner_name=partner.name if partner else None,
                city=client.permanent_city,
                district=client.permanent_district or client.permanent_city,
                state=client.permanent_state,
                account_id=account.id,
                account_code=account.code,
                category=account.category,
                principal_amount=principal,
                balance=balance,
                roi=account.roi or Decimal("0"),
                status=account.status or "",
                start_date=account.start_date,
                completed_date=account.created_at.date()
                if account.created_at
                else None,
            )
        )
    return CompletedAccountsResponse(
        summary=CompletedAccountSummary(
            total_accounts=len(accounts),
            total_principal=total_principal,
            total_balance=total_balance,
            by_category=by_category,
            by_month=by_month,
        ),
        accounts=accounts,
    )


def get_client_kyc(db: Session, client_id: int) -> ClientKycResponse:
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    partner = (
        db.query(Partner).filter(Partner.id == client.partner_id).first()
        if client.partner_id
        else None
    )
    return ClientKycResponse(
        client_id=client.id,
        client_code=client.code,
        name=client.name,
        phone=client.phone,
        email=client.email,
        partner_name=partner.name if partner else None,
        photo_data_url=client.photo_data_url,
        pan_number=client.pan_number,
        aadhaar_number=client.aadhaar_number,
        kyc_status=client.kyc_status or "Not Started",
        kyc_verified_by=client.kyc_verified_by,
        kyc_verification_date=client.kyc_verification_date,
        kyc_remarks=client.kyc_remarks,
        kyc_rejection_reason=client.kyc_rejection_reason,
        documents=[
            ClientDocumentResponse.model_validate(document)
            for document in db.query(ClientDocument)
            .filter(ClientDocument.client_id == client_id)
            .order_by(ClientDocument.created_at.desc())
            .all()
        ],
    )


def add_client_document(
    db: Session,
    client_id: int,
    payload: DocumentUploadRequest,
    user_id: Optional[int] = None,
    actor_role: Optional[str] = None,
):
    document_count = (
        db.query(ClientDocument).filter(ClientDocument.client_id == client_id).count()
    )
    if document_count >= 15:
        raise HTTPException(
            status_code=400, detail="Maximum 15 client documents are allowed"
        )
    document_url = save_data_url(
        db, payload.data_url, payload.file_name, f"clients/{client_id}/documents"
    )
    document = ClientDocument(
        client_id=client_id,
        document_name=payload.document_name,
        document_type=payload.document_type,
        file_name=payload.file_name,
        content_type=payload.content_type,
        data_url=document_url,
        uploaded_by_user_id=user_id,
    )
    db.add(document)
    client = db.query(Client).filter(Client.id == client_id).first()
    if client and (client.kyc_status or "Not Started") == "Not Started":
        client.kyc_status = "Documents Pending"
    elif (
        client
        and actor_role == CLIENT_ROLE
        and ((client.kyc_status or "") in {"Documents Pending", "Rejected"})
    ):
        client.kyc_status = "Submitted"
        client.kyc_rejection_reason = None
        _notify_reviewers_kyc(
            db,
            client,
            "KYC documents updated",
            f"{client.name} uploaded additional KYC supporting documents.",
        )
    if client:
        _add_kyc_log(
            db,
            client_id,
            "document_uploaded",
            client.kyc_status or "Documents Pending",
            f"Uploaded supporting document: {payload.document_name} ({payload.document_type}).",
            user_id,
        )
    db.commit()
    db.refresh(document)
    return ClientDocumentResponse.model_validate(document)


def replace_client_document(
    db: Session, client_id: int, document_id: int, payload: DocumentUploadRequest
):
    document = (
        db.query(ClientDocument)
        .filter(ClientDocument.id == document_id, ClientDocument.client_id == client_id)
        .first()
    )
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    document_url = save_data_url(
        db, payload.data_url, payload.file_name, f"clients/{client_id}/documents"
    )
    document.document_name = payload.document_name
    document.document_type = payload.document_type
    document.file_name = payload.file_name
    document.content_type = payload.content_type
    document.data_url = document_url
    _add_kyc_log(
        db,
        client_id,
        "document_replaced",
        "Documents Pending",
        f"Replaced supporting document: {payload.document_name} ({payload.document_type}).",
    )
    db.commit()
    db.refresh(document)
    return ClientDocumentResponse.model_validate(document)


def delete_client_document(db: Session, client_id: int, document_id: int):
    document = (
        db.query(ClientDocument)
        .filter(ClientDocument.id == document_id, ClientDocument.client_id == client_id)
        .first()
    )
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(document)
    _add_kyc_log(
        db,
        client_id,
        "document_deleted",
        "Documents Pending",
        f"Deleted supporting document: {document.document_name} ({document.document_type}).",
    )
    db.commit()
    return {"success": True, "message": "Document deleted successfully"}


def update_client_kyc_status(
    db: Session,
    client_id: int,
    payload: KycStatusUpdateRequest,
    user_id: Optional[int] = None,
):
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    client.kyc_status = payload.kyc_status
    client.kyc_verified_by = payload.verified_by
    client.kyc_verification_date = payload.verification_date
    client.kyc_remarks = payload.remarks
    client.kyc_rejection_reason = payload.rejection_reason
    message = _build_kyc_status_message(client, payload)
    _add_kyc_log(db, client_id, "status_updated", payload.kyc_status, message, user_id)
    _notify_client_kyc(db, client, f"KYC {payload.kyc_status}", message)
    db.commit()
    return get_client_kyc(db, client_id)


def submit_client_kyc(db: Session, client_id: int, user_id: Optional[int] = None):
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    client.kyc_status = "Submitted"
    client.kyc_rejection_reason = None
    message = "KYC submitted for admin/partner review."
    _add_kyc_log(db, client_id, "submitted", "Submitted", message, user_id)
    _notify_reviewers_kyc(
        db,
        client,
        "KYC submitted",
        f"{client.name} submitted KYC documents for review.",
    )
    db.commit()
    return get_client_kyc(db, client_id)


def get_client_kyc_logs(db: Session, client_id: int) -> KycLogResponse:
    logs = (
        db.query(KycLog)
        .filter(KycLog.client_id == client_id)
        .order_by(KycLog.created_at.desc())
        .all()
    )
    return KycLogResponse(logs=[KycLogItem.model_validate(log) for log in logs])


def _build_kyc_status_message(client: Client, payload: KycStatusUpdateRequest) -> str:
    remarks = (payload.remarks or "").strip()
    rejection_reason = (payload.rejection_reason or "").strip()
    if payload.kyc_status == "Verified":
        return remarks or "Your KYC has been approved."
    if payload.kyc_status == "Rejected":
        reason = (
            rejection_reason
            or remarks
            or "Please contact your partner/admin for details."
        )
        return f"Your KYC was rejected. Reason: {reason}"
    if payload.kyc_status == "Documents Pending":
        reason = (
            remarks or rejection_reason or "Please upload more supporting documents."
        )
        return f"More documents required for KYC. {reason}"
    if payload.kyc_status == "Under Review":
        return remarks or "Your KYC documents are under review."
    if payload.kyc_status == "Submitted":
        return remarks or "Your KYC has been submitted for review."
    return remarks or f"Your KYC status was updated to {payload.kyc_status}."


def create_first_login(db: Session, client: Client):
    identifier = client.phone or client.email
    if not identifier or db.query(User.id).filter(User.client_id == client.id).first():
        return None, None
    login_field = User.mobile if client.phone else User.email
    if db.query(User.id).filter(login_field == identifier).first():
        raise HTTPException(409, "That login is already in use")
    password = secrets.token_urlsafe(12)
    db.add(
        User(
            client_id=client.id,
            role="CLIENT",
            mobile=client.phone,
            email=client.email if not client.phone else None,
            password_hash=hash_password(password),
        )
    )
    return identifier, password


def edit_client_details(db: Session, payload: EditClientRequest) -> EditClientResponse:
    """
    Edit client basic details (name, phone) and optional account terms
    (principal_amount, due_amount, tenure_months, roi).
    """
    client = (
        db.query(Client)
        .filter(Client.id == payload.client_id)
        .with_for_update()
        .first()
    )
    if not client:
        raise HTTPException(status_code=404, detail="Invalid client/account")

    cleaned_name = (payload.name or "").strip()
    if not cleaned_name:
        raise HTTPException(status_code=400, detail="Client name is required")
    client.name = cleaned_name

    new_phone = (payload.phone or "").strip() or None
    if new_phone != client.phone:
        if new_phone:
            duplicate_client = (
                db.query(Client.id)
                .filter(Client.phone == new_phone, Client.id != client.id)
                .first()
            )
            if duplicate_client:
                raise HTTPException(
                    status_code=409, detail="That phone number is already in use"
                )
            duplicate_user = (
                db.query(User.id)
                .filter(User.mobile == new_phone, User.client_id != client.id)
                .first()
            )
            if duplicate_user:
                raise HTTPException(
                    status_code=409, detail="That login phone number is already in use"
                )
        existing_user = (
            db.query(User)
            .filter(User.client_id == client.id, User.role == CLIENT_ROLE)
            .first()
        )
        if existing_user and new_phone:
            existing_user.mobile = new_phone
        client.phone = new_phone

    account_fields_present = any(
        getattr(payload, field) is not None
        for field in ("principal_amount", "due_amount", "tenure_months", "roi")
    )
    if account_fields_present:
        account_q = db.query(CustomAccount).filter(CustomAccount.client_id == client.id)
        if payload.acc_id is not None:
            account_q = account_q.filter(CustomAccount.id == payload.acc_id)
        account = account_q.with_for_update().first()
        if not account:
            raise HTTPException(status_code=404, detail="Invalid client/account")

        if payload.principal_amount is not None:
            new_principal = Decimal(payload.principal_amount)
            if new_principal <= 0:
                raise HTTPException(
                    status_code=400, detail="Principal amount must be greater than zero"
                )
            old_principal = Decimal(account.principal_amount or 0)
            principal_delta = new_principal - old_principal
            account.principal_amount = new_principal
            if (account.category or "").lower() == "chitfund":
                if not account.borrowed:
                    adjusted = Decimal(account.balance or 0) + (
                        principal_delta * Decimal("0.96")
                    )
                    account.balance = max(Decimal("0"), adjusted)
            else:
                adjusted = Decimal(account.balance or 0) + principal_delta
                account.balance = max(Decimal("0"), adjusted)

        if payload.roi is not None:
            new_roi = Decimal(payload.roi)
            if new_roi < 0:
                raise HTTPException(status_code=400, detail="ROI cannot be negative")
            account.roi = new_roi

        if payload.tenure_months is not None:
            account.tenure_months = int(payload.tenure_months)

        if payload.due_amount is not None:
            new_due_amount = Decimal(payload.due_amount)
            if new_due_amount <= 0:
                raise HTTPException(
                    status_code=400, detail="Due amount must be greater than zero"
                )
            account.custom_due_amount = new_due_amount
            unpaid_dues = (
                db.query(DuePayment)
                .filter(
                    DuePayment.account_id == account.id,
                    func.lower(DuePayment.status).in_(["pending", "overdue", "unpaid"]),
                )
                .all()
            )
            outstanding_delta = Decimal("0")
            for due in unpaid_dues:
                old_due_amount = Decimal(due.due_amount or 0)
                due.due_amount = new_due_amount
                outstanding_delta += new_due_amount - old_due_amount
            if client.partner_id and outstanding_delta != 0:
                partner = (
                    db.query(Partner)
                    .filter(Partner.id == client.partner_id)
                    .first()
                )
                if partner:
                    partner.outstanding_balance = (
                        Decimal(partner.outstanding_balance or 0) + outstanding_delta
                    )

        _write_action_audit(
            db,
            None,
            "edit_account_terms",
            account.id,
            (
                f"principal={account.principal_amount}, "
                f"due={account.custom_due_amount}, "
                f"tenure={account.tenure_months}"
            ),
        )

    username, password = create_first_login(db, client)
    db.commit()
    db.refresh(client)
    return EditClientResponse(
        success=True,
        message="Operation completed successfully",
        client_id=client.id,
        login_username=username,
        temporary_password=password,
    )


def _require_action_reason(payload: ClientActionRequest) -> str:
    reason = (payload.reason or "").strip()
    if len(reason) < 5:
        raise HTTPException(
            status_code=400, detail="A reason note of at least 5 characters is required"
        )
    return reason


def _write_action_audit(
    db: Session, user_id: Optional[int], action: str, account_id: int, reason: str
) -> None:
    db.add(
        AuditLog(
            user_id=user_id,
            action=f"{action}: {reason[:180]}",
            table_name="custom_account",
            record_id=str(account_id),
        )
    )


def handle_client_action(
    db: Session, payload: ClientActionRequest, user_id: Optional[int] = None
) -> ClientActionResponse:
    _require_action_reason(payload)
    if payload.type == "delete":
        return delete_client(db, payload, user_id=user_id)
    elif payload.type == "close":
        return close_client(db, payload, user_id=user_id)
    raise HTTPException(status_code=400, detail="Invalid action type")


def delete_client(
    db: Session, payload: ClientActionRequest, user_id: Optional[int] = None
) -> ClientActionResponse:
    client = db.query(Client).filter(Client.id == payload.client_id).first()
    account = db.query(CustomAccount).filter(CustomAccount.id == payload.acc_id).first()
    if not client or not account:
        raise HTTPException(status_code=404, detail="Invalid client/account")
    reason = _require_action_reason(payload)
    _write_action_audit(db, user_id, "delete_account", account.id, reason)
    db.delete(account)
    db.commit()
    return ClientActionResponse(success=True, message="Account deleted successfully")


def close_client(
    db: Session, payload: ClientActionRequest, user_id: Optional[int] = None
) -> ClientActionResponse:
    client = db.query(Client).filter(Client.id == payload.client_id).first()
    account = db.query(CustomAccount).filter(CustomAccount.id == payload.acc_id).first()
    if not client or not account:
        raise HTTPException(status_code=404, detail="Invalid client/account")
    reason = _require_action_reason(payload)
    dues = db.query(DuePayment).filter(DuePayment.account_id == payload.acc_id).all()
    total_unpaid_amount = Decimal("0")
    total_paid_amount = Decimal("0")
    for due in dues:
        amount = float(due.due_amount or 0)
        roi = float(due.roi or 0)
        if due.status.lower() == "paid":
            total_paid_amount += Decimal(amount + roi)
        else:
            total_unpaid_amount += Decimal(amount + roi)
    account.status = "closed"
    partner = db.query(Partner).filter(Partner.id == client.partner_id).first()
    if partner:
        partner.loss += total_unpaid_amount
        partner.outstanding_balance -= total_unpaid_amount
    if account.category == "chitfund":
        total_borrowed = (
            db.query(func.sum(BorrowAmount.borrowed_amount))
            .filter(BorrowAmount.account_id == payload.acc_id)
            .scalar()
            or 0
        )
        if total_borrowed > total_paid_amount + total_unpaid_amount:
            partner.loss += total_borrowed - total_paid_amount - total_unpaid_amount
    account.status = "closed"
    account.notes = (
        (account.notes or "")
        + f" | Closed on {date.today()} with unpaid amount {total_unpaid_amount}. Reason: {reason}"
    )
    _write_action_audit(db, user_id, "close_account", account.id, reason)
    db.commit()
    return ClientActionResponse(success=True, message="Account closed successfully")
