import json, os
from datetime import date
from urllib import request as url_request
from urllib.error import URLError
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.constants.roles import CLIENT
from app.models.models import Client, CustomAccount, DuePayment, Notification, Partner
from app.schemas.reports_schema import (
    DueReminderRequest,
    DueReminderResponse,
    DueReminderResult,
)

SUPPORTED_CHANNELS = {"sms", "email", "whatsapp"}


def send_due_reminders(
    db: Session, payload: DueReminderRequest, partner_id: int | None = None
) -> DueReminderResponse:
    due_before = payload.due_before or date.today()
    channels = [
        channel.strip().lower()
        for channel in payload.channels or []
        if channel
        if channel.strip().lower() in SUPPORTED_CHANNELS
    ]
    if not channels:
        channels = ["sms"]
    effective_partner_id = partner_id or payload.partner_id
    rows_q = (
        db.query(DuePayment, Client, CustomAccount, Partner)
        .join(Client, DuePayment.client_id == Client.id)
        .join(CustomAccount, DuePayment.account_id == CustomAccount.id)
        .outerjoin(Partner, Client.partner_id == Partner.id)
        .filter(
            DuePayment.due_date <= due_before,
            func.lower(DuePayment.status).in_(["pending", "overdue"]),
        )
        .order_by(DuePayment.due_date.asc())
    )
    if effective_partner_id:
        rows_q = rows_q.filter(Client.partner_id == effective_partner_id)
    rows = rows_q.all()
    results = []
    in_app_created = 0
    for due, client, account, partner in rows:
        message = _build_due_message(due, client, account, partner)
        if _upsert_due_notification(db, due, client, message):
            in_app_created += 1
        for channel in channels:
            status, detail = _send_channel(
                channel=channel, client=client, message=message, dry_run=payload.dry_run
            )
            results.append(
                DueReminderResult(
                    due_id=due.id,
                    client_name=client.name,
                    phone=client.phone,
                    channel=channel,
                    status=status,
                    message=f"{detail}; in-app reminder ready",
                )
            )
    if rows:
        db.commit()
    sent = sum((1 for result in results if result.status == "sent"))
    skipped = sum((1 for result in results if result.status != "sent"))
    return DueReminderResponse(
        total_candidates=len(rows),
        attempted=len(results),
        sent=sent,
        skipped=skipped,
        in_app_created=in_app_created,
        results=results,
    )


def _build_due_message(
    due: DuePayment, client: Client, account: CustomAccount, partner: Partner | None
) -> str:
    total = (due.due_amount or 0) + (due.roi or 0)
    return f"Dear {client.name}, your due for account {account.code} is pending. Amount: Rs.{total}. Due date: {due.due_date}. Please contact {(partner.name if partner else 'Trail Finance')} for payment."


def _upsert_due_notification(
    db: Session, due: DuePayment, client: Client, message: str
) -> bool:
    existing = (
        db.query(Notification)
        .filter(
            Notification.category == "due_reminder",
            Notification.recipient_role == CLIENT,
            Notification.recipient_client_id == client.id,
            Notification.due_id == due.id,
        )
        .first()
    )
    if existing:
        existing.title = "Due payment reminder"
        existing.message = message
        existing.is_read = False
        return False
    db.add(
        Notification(
            title="Due payment reminder",
            message=message,
            category="due_reminder",
            recipient_role=CLIENT,
            recipient_client_id=client.id,
            due_id=due.id,
        )
    )
    return True


def _send_channel(
    channel: str, client: Client, message: str, dry_run: bool
) -> tuple[str, str]:
    if dry_run:
        return ("skipped", "Dry run only")
    if channel in {"sms", "whatsapp"} and (not client.phone):
        return ("skipped", "No phone number")
    if channel == "email" and (not client.email):
        return ("skipped", "No email address")
    webhook_url = os.getenv(f"{channel.upper()}_REMINDER_WEBHOOK_URL") or os.getenv(
        "REMINDER_WEBHOOK_URL"
    )
    if not webhook_url:
        return ("skipped", f"{channel.upper()} provider is not configured")
    payload = {
        "channel": channel,
        "to": client.email if channel == "email" else client.phone,
        "message": message,
        "client_id": client.id,
    }
    try:
        req = url_request.Request(
            webhook_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with url_request.urlopen(req, timeout=10) as response:
            if 200 <= response.status < 300:
                return ("sent", "Reminder sent")
            return ("skipped", f"Provider returned HTTP {response.status}")
    except URLError as exc:
        return ("skipped", f"Provider request failed: {exc.reason}")
    except Exception as exc:
        return ("skipped", f"Provider request failed: {exc}")
