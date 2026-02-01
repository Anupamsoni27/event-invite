from datetime import datetime
from typing import Optional, Dict, Any, List
from pydantic import BaseModel
import uuid


# Base schemas
class TemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    event_type: str = "wedding"
    tier: str = "free"


# Response schemas
class TemplateListResponse(BaseModel):
    """Template list item for gallery."""

    id: uuid.UUID
    slug: str
    name: str
    description: Optional[str]
    event_type: str
    tier: str
    thumbnail_url: Optional[str]
    preview_urls: List[str]

    class Config:
        from_attributes = True


class TemplateResponse(TemplateBase):
    """Full template details."""

    id: uuid.UUID
    slug: str
    status: str
    current_version: str
    schema: Dict[str, Any]
    defaults: Dict[str, Any]
    thumbnail_url: Optional[str]
    preview_urls: List[str]
    usage_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# Admin schemas
class TemplateCreate(TemplateBase):
    slug: str
    html_template: str
    css_styles: Optional[str] = None
    schema: Dict[str, Any] = {}
    defaults: Dict[str, Any] = {}


class TemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    tier: Optional[str] = None
    html_template: Optional[str] = None
    css_styles: Optional[str] = None
    schema: Optional[Dict[str, Any]] = None
    defaults: Optional[Dict[str, Any]] = None
    is_visible: Optional[bool] = None
