from sqlalchemy import inspect, text
from app.database.base import Base
from app.database.session import engine
from app.models import models

CLIENT_COLUMNS = {
    "alternate_phone": "VARCHAR(20)",
    "email": "VARCHAR(120)",
    "date_of_birth": "DATE",
    "gender": "VARCHAR(20)",
    "occupation": "VARCHAR(100)",
    "pan_number": "VARCHAR(10)",
    "aadhaar_number": "VARCHAR(12)",
    "referral_source": "VARCHAR(100)",
    "permanent_address_line1": "VARCHAR(200)",
    "permanent_address_line2": "VARCHAR(200)",
    "permanent_city": "VARCHAR(80)",
    "permanent_district": "VARCHAR(80)",
    "permanent_state": "VARCHAR(80)",
    "permanent_pin_code": "VARCHAR(10)",
    "current_same_as_permanent": "BOOLEAN DEFAULT 1",
    "current_address_line1": "VARCHAR(200)",
    "current_address_line2": "VARCHAR(200)",
    "current_city": "VARCHAR(80)",
    "current_district": "VARCHAR(80)",
    "current_state": "VARCHAR(80)",
    "current_pin_code": "VARCHAR(10)",
    "photo_name": "VARCHAR(200)",
    "photo_content_type": "VARCHAR(80)",
    "photo_data_url": "TEXT",
    "kyc_status": "VARCHAR(30) DEFAULT 'Not Started'",
    "kyc_verified_by": "VARCHAR(100)",
    "kyc_verification_date": "DATE",
    "kyc_remarks": "VARCHAR(500)",
    "kyc_rejection_reason": "VARCHAR(500)",
}
CUSTOM_ACCOUNT_COLUMNS = {
    "tenure_months": "INTEGER",
    "custom_due_amount": "NUMERIC(12, 2)",
}
PENDING_ACCOUNT_COLUMNS = {
    "tenure_months": "INTEGER",
}
APPLICATION_REQUEST_COLUMNS = {
    "tenure_months": "INTEGER",
    "rejection_reason": "VARCHAR(500)",
    "reviewed_by_user_id": "INTEGER",
    "reviewed_at": "DATETIME",
}
NOTIFICATION_COLUMNS = {"due_id": "INTEGER"}
SQLITE_INDEXES = [
    ("idx_due_payment_due_date", "due_payment", "due_date"),
    ("idx_due_payment_status", "due_payment", "status"),
    ("idx_due_payment_client_id", "due_payment", "client_id"),
    ("idx_due_payment_account_id", "due_payment", "account_id"),
    ("idx_due_payment_due_date_status", "due_payment", "due_date, status"),
    ("idx_client_partner_id", "client", "partner_id"),
    ("idx_client_permanent_district", "client", "permanent_district"),
    ("idx_client_current_district", "client", "current_district"),
    ("idx_custom_account_client_id", "custom_account", "client_id"),
    ("idx_custom_account_category", "custom_account", "category"),
    ("idx_custom_account_status", "custom_account", "status"),
    ("idx_borrow_amount_account_id", "borrow_amount", "account_id"),
    ("idx_transaction_client_id", '"transaction"', "client_id"),
    ("idx_transaction_account_id", '"transaction"', "account_id"),
    ("idx_transaction_due_id", '"transaction"', "due_id"),
    ("idx_transaction_created_at", '"transaction"', "created_at"),
    ("idx_notification_due_id", "notification", "due_id"),
    (
        "idx_notification_client_category",
        "notification",
        "recipient_client_id, category",
    ),
]


def ensure_schema():
    """Apply the bundled additive schema changes before accepting traffic."""
    with engine.begin() as connection:
        postgres = connection.dialect.name == "postgresql"
        if postgres:
            connection.execute(text("SELECT pg_advisory_xact_lock(7041636)"))
        Base.metadata.create_all(connection)
        inspector = inspect(connection)
        tables_present = set(inspector.get_table_names())
        for table, columns in (
            ("client", CLIENT_COLUMNS),
            ("custom_account", CUSTOM_ACCOUNT_COLUMNS),
            ("pending_client_account", PENDING_ACCOUNT_COLUMNS),
            ("application_request", APPLICATION_REQUEST_COLUMNS),
            ("notification", NOTIFICATION_COLUMNS),
        ):
            if table not in tables_present:
                continue
            present = {column["name"] for column in inspector.get_columns(table)}
            for name, definition in columns.items():
                if name not in present:
                    if postgres:
                        definition = definition.replace(
                            "DATETIME", "TIMESTAMP"
                        ).replace("BOOLEAN DEFAULT 1", "BOOLEAN DEFAULT TRUE")
                    connection.execute(
                        text(f"ALTER TABLE {table} ADD COLUMN {name} {definition}")
                    )
        for index, table, columns in SQLITE_INDEXES:
            connection.execute(
                text(f"CREATE INDEX IF NOT EXISTS {index} ON {table} ({columns})")
            )
