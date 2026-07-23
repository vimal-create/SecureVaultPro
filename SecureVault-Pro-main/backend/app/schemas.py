import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=8)
    confirm_password: str

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v: str, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("passwords do not match")
        return v

class UserLogin(BaseModel):
    username: str
    password: str

class UserResetPassword(BaseModel):
    username: str
    new_password: str = Field(..., min_length=8)

class UserOut(BaseModel):
    id: int
    username: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class HistoryOut(BaseModel):
    id: int
    filename: str
    operation: str
    file_size: int
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ProfileOut(BaseModel):
    username: str
    created_at: datetime.datetime
    total_encrypted_count: int
    total_decrypted_count: int
    total_encrypted_size: int
    total_decrypted_size: int

    class Config:
        from_attributes = True
