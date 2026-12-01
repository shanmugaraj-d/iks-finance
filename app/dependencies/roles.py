from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from app.constants.roles import ADMIN, CLIENT, PARTNER
from app.dependencies.auth import get_current_user
from app.models.models import Client, CustomAccount


def _normalize_roles(roles):
    if isinstance(roles, str):
        roles = [roles]
    return {(role or "").strip().upper() for role in roles}


def _to_int(value):
    if value in (None, ""):
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        pass


def require_role(roles):
    allowed_roles = _normalize_roles(roles)

    def role_checker(user=Depends(get_current_user)):
        if user.get("role") not in allowed_roles:
            raise HTTPException(status_code=403, detail="Forbidden")
        return user

    return role_checker


def require_roles(roles):
    """Compatibility wrapper for routers expecting require_roles."""
    return require_role(roles)


def require_active_partner(user: dict):
    partner_id = _to_int(user.get("partner_id"))
    if user.get("role") == PARTNER and (not partner_id):
        raise HTTPException(
            status_code=403, detail="Partner user is not linked to a partner"
        )
    return partner_id


def require_active_client(user: dict):
    client_id = _to_int(user.get("client_id"))
    if user.get("role") == CLIENT and (not client_id):
        raise HTTPException(
            status_code=403, detail="Client user is not linked to a client"
        )
    return client_id


def assert_client_access(db: Session, user: dict, client_id: int) -> Client:
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    role = user.get("role")
    if role == ADMIN:
        return client
    elif role == PARTNER:
        partner_id = require_active_partner(user)
        if int(client.partner_id or 0) != int(partner_id):
            raise HTTPException(
                status_code=403, detail="Partners can only access their own clients"
            )
        return client
    elif role == CLIENT:
        current_client_id = require_active_client(user)
        if int(client.id) != int(current_client_id):
            raise HTTPException(
                status_code=403, detail="Clients can only access their own data"
            )
        return client
    raise HTTPException(status_code=403, detail="Forbidden")


def assert_account_access(
    db: Session, user: dict, account_id: int, client_id: Optional[int] = None
) -> CustomAccount:
    account = db.query(CustomAccount).filter(CustomAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if client_id is not None and int(account.client_id) != int(client_id):
        raise HTTPException(status_code=400, detail="Account does not belong to client")
    assert_client_access(db, user, int(account.client_id))
    return account


def assert_partner_access(user: dict, partner_id: int) -> None:
    role = user.get("role")
    if role == ADMIN:
        return None
    elif role == PARTNER:
        current_partner_id = require_active_partner(user)
        if int(current_partner_id) != int(partner_id):
            raise HTTPException(
                status_code=403,
                detail="Partners can only access their own partner data",
            )
        return None
    raise HTTPException(status_code=403, detail="Forbidden")
