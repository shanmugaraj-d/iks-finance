from datetime import date
from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.models.models import Company


def get_or_create_today_company(db: Session):
    today = date.today()

    # 1️⃣ Check if today's record exists
    company = db.query(Company).filter(Company.date == today).first()

    if company:
        return company

    # 2️⃣ Get last record before today
    last_company = (
        db.query(Company)
        .filter(Company.date < today)
        .order_by(Company.date.desc())
        .first()
    )

    # 3️⃣ Opening balance logic
    opening_balance = last_company.closing_balance if last_company else 0

    # 4️⃣ Create today's record
    company = Company(
        date=today,
        opening_balance=opening_balance,
        closing_balance=opening_balance,
    )

    db.add(company)
    db.flush()  # ✅ don't commit here
    db.refresh(company)

    return company
