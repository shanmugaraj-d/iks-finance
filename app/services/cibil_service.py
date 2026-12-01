from datetime import date
from sqlalchemy.orm import Session
from app.models.models import DuePayment

CIBIL_APPROVAL_THRESHOLD = 650


def calculate_cibil_score(db: Session, client_id: int) -> dict:
    dues = (
        db.query(DuePayment)
        .filter(DuePayment.client_id == client_id)
        .order_by(DuePayment.due_date.asc())
        .all()
    )
    if not dues:
        return {
            "score": 650,
            "status": "New",
            "paid_count": 0,
            "late_count": 0,
            "unpaid_count": 0,
            "average_delay_days": 0,
            "threshold": CIBIL_APPROVAL_THRESHOLD,
            "eligible": True,
            "reason": "New client with no repayment history yet",
        }
    today = date.today()
    paid_count = 0
    late_count = 0
    unpaid_count = 0
    overdue_count = 0
    total_delay_days = 0
    for due in dues:
        status = (due.status or "").strip().lower()
        payment_date = due.payment_date
        if status == "paid":
            paid_count += 1
            if payment_date and due.due_date and (payment_date > due.due_date):
                late_count += 1
                total_delay_days += (payment_date - due.due_date).days
        else:
            unpaid_count += 1
            if due.due_date and due.due_date < today:
                overdue_count += 1
                total_delay_days += (today - due.due_date).days
    total_dues = len(dues)
    on_time_paid = max(0, paid_count - late_count)
    paid_ratio = paid_count / total_dues
    on_time_ratio = on_time_paid / total_dues
    unpaid_ratio = unpaid_count / total_dues
    overdue_ratio = overdue_count / total_dues
    average_delay_days = round(total_delay_days / max(1, late_count + overdue_count))
    score = 500
    score += int(on_time_ratio * 260)
    score += int(paid_ratio * 120)
    score -= int(unpaid_ratio * 140)
    score -= int(overdue_ratio * 180)
    score -= min(120, average_delay_days * 4)
    score = max(300, min(900, score))
    if score >= 750:
        status = "Excellent"
    elif score >= CIBIL_APPROVAL_THRESHOLD:
        status = "Eligible"
    elif score >= 550:
        status = "Watch"
    else:
        status = "High Risk"
    reason = (
        "Meets repayment score threshold"
        if score >= CIBIL_APPROVAL_THRESHOLD
        else f"Below threshold due to {unpaid_count} unpaid dues, {overdue_count} overdue dues, and {average_delay_days} average delay days"
    )
    return {
        "score": score,
        "status": status,
        "paid_count": paid_count,
        "late_count": late_count,
        "unpaid_count": unpaid_count,
        "average_delay_days": average_delay_days,
        "threshold": CIBIL_APPROVAL_THRESHOLD,
        "eligible": score >= CIBIL_APPROVAL_THRESHOLD,
        "reason": reason,
    }
