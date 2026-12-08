from sqlalchemy import (
    Column,
    Date,
    String,
    Boolean,
    Integer,
    ForeignKey,
    DateTime,
    Numeric,
    TIMESTAMP,
    Text,
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship as orm_relationship
from app.database.base import Base


class Partner(Base):
    __tablename__ = "partner"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    phone = Column(String(15))
    amount_collected = Column(Numeric(12, 2), default=0)
    invested_amount = Column(Numeric(12, 2), default=0)
    outstanding_balance = Column(Numeric(12, 2), default=0)
    total_revenue = Column(Numeric(12, 2), default=0)
    loss = Column(Numeric(12, 2), default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    clients = orm_relationship("Client", back_populates="partner")
    users = orm_relationship("User", back_populates="partner")


class Client(Base):
    __tablename__ = "client"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)
    partner_id = Column(Integer, ForeignKey("partner.id"), nullable=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(20))
    alternate_phone = Column(String(20), nullable=True)
    email = Column(String(120), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(20), nullable=True)
    occupation = Column(String(100), nullable=True)
    pan_number = Column(String(10), nullable=True)
    aadhaar_number = Column(String(12), nullable=True)
    referral_source = Column(String(100), nullable=True)
    permanent_address_line1 = Column(String(200), nullable=True)
    permanent_address_line2 = Column(String(200), nullable=True)
    permanent_city = Column(String(80), nullable=True)
    permanent_district = Column(String(80), nullable=True)
    permanent_state = Column(String(80), nullable=True)
    permanent_pin_code = Column(String(10), nullable=True)
    current_same_as_permanent = Column(Boolean, default=True)
    current_address_line1 = Column(String(200), nullable=True)
    current_address_line2 = Column(String(200), nullable=True)
    current_city = Column(String(80), nullable=True)
    current_district = Column(String(80), nullable=True)
    current_state = Column(String(80), nullable=True)
    current_pin_code = Column(String(10), nullable=True)
    photo_name = Column(String(200), nullable=True)
    photo_content_type = Column(String(80), nullable=True)
    photo_data_url = Column(Text, nullable=True)
    kyc_status = Column(String(30), default="Not Started")
    kyc_verified_by = Column(String(100), nullable=True)
    kyc_verification_date = Column(Date, nullable=True)
    kyc_remarks = Column(String(500), nullable=True)
    kyc_rejection_reason = Column(String(500), nullable=True)
    notes = Column(String(200))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    partner = orm_relationship("Partner", back_populates="clients")
    users = orm_relationship("User", back_populates="client")
    accounts = orm_relationship(
        "CustomAccount", back_populates="client", cascade="all, delete-orphan"
    )
    dues = orm_relationship(
        "DuePayment", back_populates="client", cascade="all, delete-orphan"
    )
    transactions = orm_relationship(
        "Transaction", back_populates="client", cascade="all, delete-orphan"
    )
    co_applicants = orm_relationship(
        "ClientCoApplicant", back_populates="client", cascade="all, delete-orphan"
    )
    documents = orm_relationship(
        "ClientDocument", back_populates="client", cascade="all, delete-orphan"
    )


class ClientCoApplicant(Base):
    __tablename__ = "client_co_applicant"
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    name = Column(String(100), nullable=False)
    relationship = Column(String(60), nullable=True)
    phone = Column(String(20), nullable=True)
    occupation = Column(String(100), nullable=True)
    pan_number = Column(String(10), nullable=True)
    aadhaar_number = Column(String(12), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    client = orm_relationship("Client", back_populates="co_applicants")


class ClientDocument(Base):
    __tablename__ = "client_document"
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    document_name = Column(String(150), nullable=False)
    document_type = Column(String(60), nullable=False)
    file_name = Column(String(200), nullable=False)
    content_type = Column(String(80), nullable=True)
    data_url = Column(Text, nullable=False)
    uploaded_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    client = orm_relationship("Client", back_populates="documents")


class KycLog(Base):
    __tablename__ = "kyc_log"
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    actor_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(50), nullable=False)
    status = Column(String(30), nullable=False)
    message = Column(String(500), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    client = orm_relationship("Client")
    actor = orm_relationship("User")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=True)
    mobile = Column(String, unique=True, nullable=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)
    partner_id = Column(Integer, ForeignKey("partner.id"), nullable=True)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    partner = orm_relationship("Partner", back_populates="users")
    client = orm_relationship("Client", back_populates="users")
    transactions = orm_relationship("Transaction", back_populates="user")


class CustomAccount(Base):
    __tablename__ = "custom_account"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    category = Column(String(20))
    principal_amount = Column(Numeric(12, 2), nullable=False)
    balance = Column(Numeric(12, 2), default=0)
    roi = Column(Numeric(5, 2), nullable=False)
    tenure_months = Column(Integer, nullable=True)
    custom_due_amount = Column(Numeric(12, 2), nullable=True)
    status = Column(String(20), default="active")
    start_date = Column(Date)
    borrowed = Column(Boolean, default=False)
    borrowed_date = Column(Date, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    notes = Column(String(500), nullable=True)
    client = orm_relationship("Client", back_populates="accounts")
    dues = orm_relationship(
        "DuePayment", back_populates="account", cascade="all, delete-orphan"
    )
    transactions = orm_relationship(
        "Transaction", back_populates="account", cascade="all, delete-orphan"
    )
    borrows = orm_relationship(
        "BorrowAmount", back_populates="account", cascade="all, delete-orphan"
    )


class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(50), nullable=True)
    table_name = Column(String(100), nullable=True)
    record_id = Column(String(50), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    user = orm_relationship("User")


class BorrowAmount(Base):
    __tablename__ = "borrow_amount"
    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("custom_account.id"), nullable=False)
    total_borrowable = Column(Numeric(12, 2), nullable=False, default=0)
    borrowed_amount = Column(Numeric(12, 2), nullable=False, default=0)
    balance_amount = Column(Numeric(12, 2), nullable=False, default=0)
    date = Column(Date, nullable=True)
    account = orm_relationship("CustomAccount", back_populates="borrows")


class Company(Base):
    __tablename__ = "company"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, unique=True)
    opening_balance = Column(Numeric(12, 2), nullable=False, default=0)
    closing_balance = Column(Numeric(12, 2), nullable=False, default=0)
    created_at = Column(DateTime, server_default=func.now())


class DuePayment(Base):
    __tablename__ = "due_payment"
    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("custom_account.id"), nullable=False)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    due_amount = Column(Numeric(12, 2), nullable=False)
    roi = Column(Numeric(12, 2), default=0)
    due_date = Column(Date, nullable=False)
    payment_date = Column(Date)
    paid_amount = Column(Numeric(12, 2), default=0)
    status = Column(String(20), default="pending")
    created_at = Column(DateTime, server_default=func.now())
    account = orm_relationship("CustomAccount", back_populates="dues")
    client = orm_relationship("Client", back_populates="dues")
    transactions = orm_relationship(
        "Transaction", back_populates="due", cascade="all, delete-orphan"
    )


class InvestWithdraw(Base):
    __tablename__ = "invest_withdraw"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False)
    amount = Column(Numeric(12, 2), default=0.0)
    name = Column(String(100), nullable=False)
    payment_type = Column(String(100))
    type = Column(String(50), nullable=False)
    notes = Column(String(200))
    created_at = Column(DateTime, server_default=func.now())


class Transaction(Base):
    __tablename__ = "transaction"
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("client.id"))
    account_id = Column(Integer, ForeignKey("custom_account.id"))
    due_id = Column(Integer, ForeignKey("due_payment.id"))
    type = Column(String(50), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    roi = Column(Numeric(12, 2), default=0)
    name = Column(String)
    payment_type = Column(String(50))
    event_type = Column(String)
    paid_by_user_id = Column(Integer, ForeignKey("users.id"))
    reference_transaction_id = Column(Integer, ForeignKey("transaction.id"))
    created_at = Column(TIMESTAMP, server_default=func.now())
    client = orm_relationship("Client", back_populates="transactions")
    account = orm_relationship("CustomAccount", back_populates="transactions")
    due = orm_relationship("DuePayment", back_populates="transactions")
    user = orm_relationship("User", back_populates="transactions")
    reference_transaction = orm_relationship("Transaction", remote_side=[id])


class ApplicationRequest(Base):
    __tablename__ = "application_request"
    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("client.id"), nullable=False)
    partner_id = Column(Integer, ForeignKey("partner.id"), nullable=True)
    request_type = Column(String(20), nullable=False)
    amount = Column(Numeric(12, 2), nullable=True)
    tenure_months = Column(Integer, nullable=True)
    notes = Column(String(500), nullable=True)
    status = Column(String(20), default="pending")
    rejection_reason = Column(String(500), nullable=True)
    reviewed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    client = orm_relationship("Client")
    partner = orm_relationship("Partner")


class Notification(Base):
    __tablename__ = "notification"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(String(500), nullable=False)
    category = Column(String(50), nullable=False, default="general")
    recipient_role = Column(String(20), nullable=False)
    recipient_partner_id = Column(Integer, ForeignKey("partner.id"), nullable=True)
    recipient_client_id = Column(Integer, ForeignKey("client.id"), nullable=True)
    application_request_id = Column(
        Integer, ForeignKey("application_request.id"), nullable=True
    )
    due_id = Column(Integer, ForeignKey("due_payment.id"), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    application_request = orm_relationship("ApplicationRequest")
    due = orm_relationship("DuePayment")
