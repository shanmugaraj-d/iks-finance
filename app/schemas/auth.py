from pydantic import BaseModel


class LoginRequest(BaseModel):
    identifier: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    role: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
