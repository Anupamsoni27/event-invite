from datetime import datetime, date
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field, field_validator
import uuid
import re


# Base schemas
class EventBase(BaseModel):
    title: Optional[str] = None
    event_type: str = "wedding"
    primary_date: Optional[date] = None


# Create schemas
class EventCreate(EventBase):
    slug: str = Field(..., min_length=3, max_length=100)
    template_id: Optional[uuid.UUID] = None

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v: str) -> str:
        v = v.lower().strip()
        if not re.match(r"^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$", v):
            raise ValueError(
                "Slug must contain only lowercase letters, numbers, and hyphens"
            )
        if "--" in v:
            raise ValueError("Consecutive hyphens not allowed")
        return v


# Update schemas
class EventUpdate(BaseModel):
    title: Optional[str] = None
    primary_date: Optional[date] = None


class EventConfigUpdate(BaseModel):
    """Update event configuration (sections, theme, etc.)"""

    config: Dict[str, Any]


# Response schemas
class EventResponse(EventBase):
    id: uuid.UUID
    owner_id: uuid.UUID
    slug: str
    template_id: Optional[uuid.UUID]
    template_version: Optional[str]
    config: Dict[str, Any]
    status: str
    view_count: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime]

    class Config:
        from_attributes = True


class EventListResponse(BaseModel):
    id: uuid.UUID
    slug: str
    title: Optional[str]
    event_type: str
    status: str
    primary_date: Optional[date]
    view_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class EventPublishRequest(BaseModel):
    """Request to publish an event."""

    pass  # No additional data needed


class EventPublishResponse(BaseModel):
    success: bool
    message: str
    subdomain_url: str
