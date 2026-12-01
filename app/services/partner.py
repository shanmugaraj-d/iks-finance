from sqlalchemy.orm import Session

from app.models.models import CustomAccount
from app.models.models import Client
from app.models.models import DuePayment
from app.models.models import Partner
from app.schemas.partner import (
    AccountMini,
    ClientAccountItem,
    ClientMini,
    DueCombinedItem,
    DueMini,
    FunderDetailsRequest,
    FunderDetailsResponse,
    PartnerItemResponse,
    PartnersListResponse,
)


def get_all_partners(db: Session) -> PartnersListResponse:
    partners_data = (
        db.query(
            Partner.id.label("partner_id"),
            Partner.name,
            Partner.phone,
            Partner.invested_amount,
            Partner.outstanding_balance,
            Partner.amount_collected,
            Partner.total_revenue,
            Partner.loss,
            Partner.created_at,  # use created_at instead of old date
        )
        .order_by(Partner.id.asc())
        .all()
    )

    result = [
        PartnerItemResponse(
            partner_id=p.partner_id,
            name=p.name,
            phone=p.phone,
            invested_amount=p.invested_amount or 0,
            outstanding_balance=p.outstanding_balance or 0,
            amount_collected=p.amount_collected or 0,
            total_revenue=p.total_revenue or 0,
            loss=p.loss or 0,
            date=p.created_at,
        )
        for p in partners_data
    ]

    return PartnersListResponse(partners=result)


def get_funder_clients_dues(
    db: Session, data: FunderDetailsRequest
) -> FunderDetailsResponse:

    start_date = data.start
    end_date = data.end
    partner_id = data.funder_id

    # =========================
    # 🔹 Fetch Clients
    # =========================
    clients = db.query(Client).filter(Client.partner_id == partner_id).all()
    client_ids = [c.id for c in clients]

    if not client_ids:
        return FunderDetailsResponse(success=True, clients=[], dues=[])

    # =========================
    # 🔹 Fetch Accounts
    # =========================
    accounts = (
        db.query(CustomAccount).filter(CustomAccount.client_id.in_(client_ids)).all()
    )
    account_ids = [a.id for a in accounts]

    # =========================
    # 🔹 Fetch Dues
    # =========================
    dues = []
    if account_ids:
        dues = (
            db.query(DuePayment)
            .filter(DuePayment.account_id.in_(account_ids))
            .filter(DuePayment.due_date.between(start_date, end_date))
            .all()
        )

    # =========================
    # 🔹 Lookup Maps
    # =========================
    client_map = {c.id: c for c in clients}
    account_map = {a.id: a for a in accounts}

    # =========================
    # 🔥 CLIENT + ACCOUNT
    # =========================
    clients_combined = []

    for account in accounts:
        client = client_map.get(account.client_id)

        clients_combined.append(
            ClientAccountItem(
                client=ClientMini(
                    client_id=client.id,
                    name=client.name,
                    phone=client.phone,
                )
                if client
                else None,
                account=AccountMini(
                    account_id=account.id,
                    category=account.category,
                    amount=account.principal_amount,
                    balance=account.balance,
                    status=account.status,
                    date=account.start_date,
                ),
            )
        )

    # =========================
    # 🔥 CLIENT + ACCOUNT + DUE
    # =========================
    dues_combined = []

    for due in dues:
        account = account_map.get(due.account_id)
        client = client_map.get(account.client_id) if account else None

        dues_combined.append(
            DueCombinedItem(
                due=DueMini(
                    due_id=due.id,
                    due_amount=due.due_amount,
                    roi=due.roi,
                    due_date=due.due_date,
                    status=due.status,
                ),
                account=AccountMini(
                    account_id=account.id,
                    category=account.category,
                    balance=account.balance,
                    amount=account.principal_amount,
                    status=account.status,
                    date=account.start_date,
                )
                if account
                else None,
                client=ClientMini(
                    client_id=client.id,
                    name=client.name,
                    phone=client.phone,
                )
                if client
                else None,
            )
        )

    return FunderDetailsResponse(
        success=True,
        clients=clients_combined,
        dues=dues_combined,
    )
