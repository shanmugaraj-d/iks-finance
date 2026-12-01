from pydantic import BaseModel, EmailStr


class PartnerCreateRequest(BaseModel):
    name: str
    phone: str
    email: EmailStr
    password: str
