import re
from datetime import date, datetime
from decimal import Decimal
from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)
from typing import List, Literal, Optional

PHONE_PATTERN = "^\\d{10}$"
PAN_PATTERN = "^[A-Z]{5}[0-9]{4}[A-Z]$"
AADHAAR_PATTERN = "^\\d{12}$"
PHOTO_TYPES = {"image/jpeg", "image/png"}
DOCUMENT_TYPES = {"application/pdf", "image/jpeg", "image/png"}
MAX_PHOTO_SIZE = 5242880
MAX_DOCUMENT_SIZE = 10485760
MAX_CLIENT_DOCUMENTS = 15


class AddressPayload(BaseModel):
    address_line1: str | None = None
    address_line2: str | None = None
    city: str | None = None
    district: str | None = None
    state: str | None = None
    pin_code: str | None = None


class CoApplicantPayload(BaseModel):
    name: Optional[str] = None
    relationship: Optional[str] = None
    phone: Optional[str] = None
    occupation: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: Optional[str]) -> Optional[str]:
        if not value:
            return None
        value = value.strip()
        if not __import__("re").match(PHONE_PATTERN, value):
            raise ValueError("Phone number must contain 10 digits")
        return value

    @field_validator("pan_number")
    @classmethod
    def validate_pan(cls, value: Optional[str]) -> Optional[str]:
        if not value:
            return None
        value = value.strip().upper()
        if not __import__("re").match(PAN_PATTERN, value):
            raise ValueError("PAN must be in ABCDE1234F format")
        return value

    @field_validator("aadhaar_number")
    @classmethod
    def validate_aadhaar(cls, value: Optional[str]) -> Optional[str]:
        if not value:
            return None
        value = value.strip()
        if not __import__("re").match(AADHAAR_PATTERN, value):
            raise ValueError("Aadhaar number must contain 12 digits")
        return value


class ClientFilePayload(BaseModel):
    file_name: str
    content_type: str
    data_url: str
    size: int


class ClientDocumentPayload(ClientFilePayload):
    document_name: str
    document_type: str


class IntakeDocument(ClientDocumentPayload):
    document_name: str | None = None
    document_type: str | None = None


class ClientCreateRequest(BaseModel):
    name: str | None = None
    phone: str | None = None
    alternate_phone: str | None = None
    email: EmailStr | None = None
    date_of_birth: date | None = None
    gender: str | None = None
    occupation: str | None = None
    pan_number: str | None = None
    aadhaar_number: str | None = None
    referral_source: Optional[str] = None
    permanent_address: AddressPayload | None = None
    current_same_as_permanent: bool = True
    current_address: Optional[AddressPayload] = None
    co_applicants: List[CoApplicantPayload] = Field(default_factory=list)
    photo: Optional[ClientFilePayload] = None
    supporting_documents: List[IntakeDocument] = Field(default_factory=list)
    category: str | None = None
    notes: Optional[str] = None
    partner_id: Optional[int] = None
    principal_amount: float | None = None
    roi: Optional[float] = None
    tenure_months: Optional[int] = Field(default=None, ge=1, le=240)
    start_date: date | None = None

    @model_validator(mode="after")
    def validate_create_payload(self):
        if len(self.supporting_documents) > MAX_CLIENT_DOCUMENTS:
            raise ValueError(
                f"Maximum {MAX_CLIENT_DOCUMENTS} supporting documents are allowed"
            )
        if self.photo:
            if self.photo.content_type not in PHOTO_TYPES:
                raise ValueError("Client photo must be JPG, JPEG, or PNG")
            if self.photo.size > MAX_PHOTO_SIZE:
                raise ValueError("Client photo must be 5 MB or smaller")
        for document in self.supporting_documents:
            if document.content_type not in DOCUMENT_TYPES:
                raise ValueError("Supporting documents must be PDF, JPG, JPEG, or PNG")
            if not document.size > MAX_DOCUMENT_SIZE:
                continue
            raise ValueError("Each supporting document must be 10 MB or smaller")
        return self

    @model_validator(mode="before")
    @classmethod
    def normalize_blanks(cls, values):
        if not isinstance(values, dict):
            return values
        normalized = {
            key: (value.strip() or None) if isinstance(value, str) else value
            for key, value in values.items()
        }
        # Null collection and checkbox controls mean the same as an omitted field.
        for key in (
            "co_applicants",
            "supporting_documents",
            "current_same_as_permanent",
        ):
            if normalized.get(key) is None:
                normalized.pop(key, None)
        return normalized

    @field_validator("phone", "alternate_phone")
    @classmethod
    def phone_format(cls, value):
        if value and (not re.fullmatch(PHONE_PATTERN, value)):
            raise ValueError("Phone number must contain 10 digits")
        return value

    @field_validator("pan_number")
    @classmethod
    def pan_format(cls, value):
        if value and (not re.fullmatch(PAN_PATTERN, value.upper())):
            raise ValueError("PAN must be in ABCDE1234F format")
        return value.upper() if value else None

    @field_validator("aadhaar_number")
    @classmethod
    def aadhaar_format(cls, value):
        if value and (not re.fullmatch(AADHAAR_PATTERN, value)):
            raise ValueError("Aadhaar must contain 12 digits")
        return value


class ViewClientItemResponse(BaseModel):
    sno: int
    client_id: int
    client_code: str
    name: str
    mobile: Optional[str] = None
    phone: Optional[str] = None
    alternate_phone: Optional[str] = None
    email: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    kyc_status: Optional[str] = "Not Started"
    partner_id: Optional[int] = None
    partner_name: Optional[str] = None
    account_id: int
    account_code: str
    category: Optional[str] = None
    principal_amount: Decimal = 0
    balance: Decimal = 0
    roi: Decimal = 0
    tenure_months: Optional[int] = None
    due_amount: Optional[Decimal] = None
    start_date: Optional[date] = None
    interval: str = "Monthly"
    due: str
    status: Optional[str] = None
    created_at: Optional[datetime] = None
    cibil_score: int = 650
    cibil_status: str = "New"


class ViewClientsListResponse(BaseModel):
    clients: List[ViewClientItemResponse]


from pydantic import BaseModel
from typing import Optional


class EditClientRequest(BaseModel):
    client_id: int
    acc_id: Optional[int] = None
    name: str
    phone: Optional[str] = None
    principal_amount: Optional[Decimal] = None
    due_amount: Optional[Decimal] = None
    tenure_months: Optional[int] = Field(default=None, ge=1, le=240)
    roi: Optional[Decimal] = None


class EditClientResponse(BaseModel):
    login_username: str | None = None
    temporary_password: str | None = None
    success: bool
    message: str
    client_id: int


class ClientActionRequest(BaseModel):
    client_id: int
    acc_id: int
    type: Literal["delete", "close"]
    reason: str


class ClientActionResponse(BaseModel):
    success: bool
    message: str


class ClientDocumentResponse(BaseModel):
    id: int
    document_name: str
    document_type: str
    file_name: str
    content_type: Optional[str] = None
    data_url: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ClientKycResponse(BaseModel):
    client_id: int
    client_code: str
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    partner_name: Optional[str] = None
    photo_data_url: Optional[str] = None
    pan_number: Optional[str] = None
    aadhaar_number: Optional[str] = None
    kyc_status: str
    kyc_verified_by: Optional[str] = None
    kyc_verification_date: Optional[date] = None
    kyc_remarks: Optional[str] = None
    kyc_rejection_reason: Optional[str] = None
    documents: List[ClientDocumentResponse] = Field(default_factory=list)


class KycLogItem(BaseModel):
    id: int
    action: str
    status: str
    message: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class KycLogResponse(BaseModel):
    logs: List[KycLogItem] = Field(default_factory=list)


class KycStatusUpdateRequest(BaseModel):
    kyc_status: Literal[
        "Not Started",
        "Documents Pending",
        "Submitted",
        "Under Review",
        "Verified",
        "Rejected",
    ]
    verified_by: Optional[str] = None
    verification_date: Optional[date] = None
    remarks: Optional[str] = None
    rejection_reason: Optional[str] = None


class DocumentUploadRequest(ClientDocumentPayload):
    @model_validator(mode="after")
    def validate_document_upload(self):
        if self.content_type not in DOCUMENT_TYPES:
            raise ValueError("Document must be PDF, JPG, JPEG, or PNG")
        elif self.size > MAX_DOCUMENT_SIZE:
            raise ValueError("Document must be 10 MB or smaller")
        return self


class CompletedAccountItem(BaseModel):
    client_id: int
    client_code: str
    client_name: str
    phone: Optional[str] = None
    partner_name: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    account_id: int
    account_code: str
    category: Optional[str] = None
    principal_amount: Decimal = 0
    balance: Decimal = 0
    roi: Decimal = 0
    status: str
    start_date: Optional[date] = None
    completed_date: Optional[date] = None


class CompletedAccountSummary(BaseModel):
    total_accounts: int
    total_principal: Decimal
    total_balance: Decimal
    by_category: dict[str, int]
    by_month: dict[str, int]


class CompletedAccountsResponse(BaseModel):
    summary: CompletedAccountSummary
    accounts: List[CompletedAccountItem]
