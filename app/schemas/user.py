from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field
import uuid


# Base schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None


# Create schemas
class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserRegister(UserCreate):
    """Schema for user registration."""

    pass


# Update schemas
class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None


class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)


# Response schemas
class UserResponse(UserBase):
    id: uuid.UUID
    role: str
    tier: str
    is_active: bool
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserProfile(UserResponse):
    """Extended user profile with stats."""

    event_count: int = 0


# Auth schemas
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    refresh_token: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
