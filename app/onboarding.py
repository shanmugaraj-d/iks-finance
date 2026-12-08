"""Client intake and account activation share the original account posting service."""

from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import Column, Date, Float, ForeignKey, Integer, String, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants.roles import ADMIN, PARTNER
from app.database.base import Base
from app.database.session import get_db
from app.dependencies.roles import require_roles
from app.models.models import (
    ApplicationRequest,
    Notification,
    Client,
    ClientCoApplicant,
    ClientDocument,
    Partner,
    User,
)
from app.schemas.client import ClientCreateRequest
from app.services.account_service import create_account_with_emi
from app.services.client_service import (
    _add_kyc_log,
    _notify_reviewers_kyc,
    create_first_login,
)
from app.utils.code_generator import _next_code
from app.utils.file_storage import save_data_url

router = APIRouter(prefix="/clients", tags=["Clients"])
staff = Depends(require_roles([ADMIN, PARTNER]))


class PendingAccount(Base):
    __tablename__ = "pending_client_account"
    client_id = Column(
        Integer, ForeignKey("client.id", ondelete="CASCADE"), primary_key=True
    )
    category = Column(String(20))
    principal_amount = Column(Float)
    roi = Column(Float)
    tenure_months = Column(Integer, nullable=True)
    start_date = Column(Date)


class AccountTerms(BaseModel):
    name: str | None = None
    phone: str | None = Field(default=None, pattern=r"^\d{10}$")
    email: EmailStr | None = None
    partner_id: int | None = None
    category: str | None = None
    principal_amount: float | None = None
    roi: float | None = None
    tenure_months: int | None = Field(default=None, ge=1, le=240)
    start_date: date | None = None


def lock_intake(db):
    # Serialise the legacy sequential code generators across web requests.
    if db.get_bind().dialect.name == "postgresql":
        db.execute(text("SELECT pg_advisory_xact_lock(7041635)"))
    elif not db.in_transaction():
        db.execute(text("BEGIN IMMEDIATE"))


def select_partner(db, requested, user):
    partner_id = user.get("partner_id") if user["role"] == PARTNER else requested
    if user["role"] == PARTNER and not partner_id:
        raise HTTPException(403, "Partner login is not linked to a partner")
    if partner_id is not None:
        partner = db.get(Partner, int(partner_id))
        if not partner or not partner.is_active:
            raise HTTPException(404, "Partner not found")
        return partner.id
    return None


def save_profile(db, data, partner_id):
    if data.phone and (
        db.scalar(select(Client.id).where(Client.phone == data.phone))
        or db.scalar(select(User.id).where(User.mobile == data.phone))
    ):
        raise HTTPException(400, "Client phone already exists")
    code = _next_code(db, Client, "CCLNT", 4, legacy_prefixes=("CLNT",))
    # The existing reports require a display name. Use the stable client code until named.
    client = Client(
        code=code,
        name=data.name or code,
        partner_id=partner_id,
        kyc_status="Submitted" if data.supporting_documents else "Not Started",
    )
    for key in (
        "phone",
        "alternate_phone",
        "email",
        "date_of_birth",
        "gender",
        "occupation",
        "pan_number",
        "aadhaar_number",
        "referral_source",
        "notes",
        "current_same_as_permanent",
    ):
        setattr(client, key, getattr(data, key))
    if data.start_date:
        client.created_at = data.start_date
    current = (
        data.permanent_address
        if data.current_same_as_permanent
        else data.current_address
    )
    for prefix, address in (
        ("permanent", data.permanent_address),
        ("current", current),
    ):
        if address:
            for key, value in address.model_dump().items():
                setattr(client, f"{prefix}_{key}", value)
    db.add(client)
    db.flush()
    if data.photo:
        client.photo_name, client.photo_content_type = (
            data.photo.file_name,
            data.photo.content_type,
        )
        client.photo_data_url = save_data_url(
            db, data.photo.data_url, data.photo.file_name, f"clients/{client.id}/photos"
        )
    for person in data.co_applicants:
        values = person.model_dump()
        if any(values.values()):
            db.add(
                ClientCoApplicant(
                    client_id=client.id, **{**values, "name": person.name or ""}
                )
            )
    for document in data.supporting_documents:
        url = save_data_url(
            db, document.data_url, document.file_name, f"clients/{client.id}/documents"
        )
        db.add(
            ClientDocument(
                client_id=client.id,
                document_name=document.document_name or document.file_name,
                document_type=document.document_type or "Other",
                file_name=document.file_name,
                content_type=document.content_type,
                data_url=url,
            )
        )
    if data.supporting_documents:
        _add_kyc_log(
            db,
            client.id,
            "submitted",
            "Submitted",
            "Initial supporting documents were uploaded during client creation.",
        )
        _notify_reviewers_kyc(
            db,
            client,
            "KYC submitted",
            f"{client.name} submitted KYC documents for review.",
        )
    username, password = create_first_login(db, client)
    return client, username, password


def save_terms(db, client, terms):
    pending = db.get(PendingAccount, client.id)
    if not pending:
        pending = PendingAccount(client_id=client.id)
        db.add(pending)
    for key in ("category", "principal_amount", "roi", "tenure_months", "start_date"):
        if key in terms.model_fields_set:
            setattr(pending, key, getattr(terms, key))
    if (
        client.partner_id is None
        or not pending.category
        or pending.principal_amount is None
        or not pending.start_date
        or (pending.category != "chitfund" and pending.roi is None)
    ):
        db.commit()
        return None
    category, principal, roi, tenure_months, start = (
        pending.category,
        pending.principal_amount,
        pending.roi,
        pending.tenure_months,
        pending.start_date,
    )
    db.flush()
    db.delete(pending)
    # This existing service commits the client, login, account and ledger as one transaction.
    return create_account_with_emi(
        db,
        client.id,
        category,
        principal,
        0 if category == "chitfund" and roi is None else roi,
        start,
        client.partner_id,
        tenure_months=tenure_months,
    )


@router.post("/create")
def create_client(
    data: ClientCreateRequest, db: Session = Depends(get_db), current_user=staff
):
    lock_intake(db)
    partner_id = select_partner(db, data.partner_id, current_user)
    try:
        client, username, password = save_profile(db, data, partner_id)
        account = save_terms(db, client, data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            409, "Client code or login already exists. Check the client list and retry."
        )
    return {
        "client_id": client.id,
        "code": client.code,
        "account_code": account.code if account else None,
        "login_username": username,
        "temporary_password": password,
        "message": "Client created",
    }


@router.get("/pending-accounts")
def pending_accounts(db: Session = Depends(get_db), current_user=staff):
    query = select(Client, PendingAccount).join(
        PendingAccount, PendingAccount.client_id == Client.id
    )
    if current_user["role"] == PARTNER:
        query = query.where(Client.partner_id == int(current_user["partner_id"]))
    return [
        dict(
            client_id=c.id,
            code=c.code,
            name=c.name,
            phone=c.phone,
            email=c.email,
            partner_id=c.partner_id,
            category=p.category,
            principal_amount=p.principal_amount,
            roi=p.roi,
            tenure_months=p.tenure_months,
            start_date=p.start_date,
        )
        for c, p in db.execute(query.order_by(Client.id.desc()))
    ]


def assign_portfolio(db, client, partner_id):
    """Move the client's requests and private staff notifications with the portfolio."""
    client.partner_id = partner_id
    requests = db.scalars(
        select(ApplicationRequest)
        .where(ApplicationRequest.client_id == client.id)
        .with_for_update()
    ).all()
    request_ids = [item.id for item in requests]
    notices = db.scalars(
        select(Notification).where(
            Notification.recipient_role == PARTNER,
            (Notification.recipient_client_id == client.id)
            | Notification.application_request_id.in_(request_ids),
        )
    ).all()
    existing = {notice.application_request_id for notice in notices}
    for notice in notices:
        notice.recipient_partner_id = partner_id
        notice.is_read = False
    for item in requests:
        item.partner_id = partner_id
        if item.status == "pending" and partner_id and item.id not in existing:
            db.add(
                Notification(
                    title="Application awaiting review",
                    message=f"{client.name} requested {item.request_type}.",
                    category="application_request",
                    recipient_role=PARTNER,
                    recipient_partner_id=partner_id,
                    application_request_id=item.id,
                )
            )


@router.post("/{client_id}/pending-account")
def finish_account(
    client_id: int,
    terms: AccountTerms,
    db: Session = Depends(get_db),
    current_user=staff,
):
    lock_intake(db)
    client = db.scalar(select(Client).where(Client.id == client_id).with_for_update())
    if not client or not db.get(PendingAccount, client_id):
        raise HTTPException(404, "Pending account not found")
    if current_user["role"] == PARTNER and client.partner_id != int(
        current_user["partner_id"]
    ):
        raise HTTPException(403, "Forbidden")
    if current_user["role"] == PARTNER or "partner_id" in terms.model_fields_set:
        assigned = select_partner(db, terms.partner_id, current_user)
        if assigned != client.partner_id:
            assign_portfolio(db, client, assigned)
    if terms.name and terms.name.strip():
        client.name = terms.name.strip()
    if terms.phone and not client.phone:
        if db.scalar(
            select(Client.id).where(Client.phone == terms.phone, Client.id != client.id)
        ):
            raise HTTPException(409, "That phone number is already in use")
        client.phone = terms.phone
    if terms.email and not client.email:
        client.email = terms.email
    username, password = create_first_login(db, client)
    account = save_terms(db, client, terms)
    return {
        "code": client.code,
        "account_code": account.code if account else None,
        "login_username": username,
        "temporary_password": password,
    }
