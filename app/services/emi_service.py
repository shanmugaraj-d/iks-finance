import calendar
from datetime import date
from dateutil.relativedelta import relativedelta
from decimal import Decimal


# ---------------------------------------
# FINANCE EMI
# ---------------------------------------
def generate_finance_dues(account, client_id, tenure):

    dues = []
    principal = Decimal(account.principal_amount)
    roi = Decimal(account.roi)
    monthly_principal = principal / Decimal(tenure)
    monthly_interest = (principal * roi) / Decimal(100)
    fixed_emi = monthly_principal + monthly_interest

    for month in range(tenure):
        due_date = account.start_date + relativedelta(months=month)

        dues.append(
            {
                "client_id": client_id,
                "account_id": account.id,
                "due_amount": fixed_emi,
                "principal_component": monthly_principal,
                "interest_component": monthly_interest,
                "due_date": due_date,
            }
        )

    return dues


# ---------------------------------------
# LOAN EMI (Interest Only)
# ---------------------------------------
def generate_loan_dues(account, client_id, tenure):

    dues = []

    for month in range(tenure):
        due_date = account.start_date + relativedelta(months=month)

        interest = account.balance * (account.roi / 100)

        dues.append(
            {
                "client_id": client_id,
                "account_id": account.id,
                "due_amount": interest,
                "principal_component": 0,
                "interest_component": interest,
                "due_date": due_date,
            }
        )

    return dues


def generate_loan_first_due(account, client_id):

    due_date = account.start_date
    interest = Decimal(account.balance) * (Decimal(account.roi) / Decimal(100))

    return [
        {
            "client_id": client_id,
            "account_id": account.id,
            "due_amount": interest,
            "principal_component": Decimal(0),
            "interest_component": interest,
            "due_date": due_date,
        }
    ]


# ---------------------------------------
# CHITFUND EMI
# ---------------------------------------
def generate_chit_dues(account, client_id, tenure):

    dues = []

    base = account.principal_amount / tenure

    balance = account.principal_amount

    for month in range(tenure):
        due_date = account.start_date + relativedelta(months=month)

        roi = balance * 0.01

        if month == 0:
            balance = balance - (balance * 0.04)
        else:
            balance += roi

        dues.append(
            {
                "client_id": client_id,
                "account_id": account.id,
                "due_amount": base + roi,
                "principal_component": base,
                "interest_component": roi,
                "due_date": due_date,
            }
        )

    return dues


def generate_chit_first_due(account, client_id):
    base = Decimal(account.principal_amount) / Decimal(20)
    due_date = account.start_date

    return [
        {
            "client_id": client_id,
            "account_id": account.id,
            "due_amount": base,
            "principal_component": base,
            "interest_component": Decimal(0),
            "due_date": due_date,
        }
    ]


def _align_due_day(base_date: date, day: int) -> date:
    last_day = calendar.monthrange(base_date.year, base_date.month)[1]
    return date(base_date.year, base_date.month, min(day, last_day))


def generate_chit_forward_dues(account, client_id):
    """
    Generate 20 chit dues forward from effective start month.
    If account.start_date is in the past, effective start is current month
    to avoid retroactive pending dues at creation time.
    """
    dues = []
    base = Decimal(account.principal_amount) / Decimal(20)
    today = date.today()

    start_anchor = account.start_date if account.start_date >= today else today
    due_day = account.start_date.day
    month_cursor = _align_due_day(start_anchor, due_day)

    generated = 0
    while generated < 20:
        dues.append(
            {
                "client_id": client_id,
                "account_id": account.id,
                "due_amount": base,
                "principal_component": base,
                "interest_component": Decimal(0),
                "due_date": month_cursor,
            }
        )
        month_cursor = _align_due_day(month_cursor + relativedelta(months=1), due_day)
        generated += 1

    return dues
