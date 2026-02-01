from app.schemas.user import (
    UserCreate,
    UserRegister,
    UserUpdate,
    UserResponse,
    UserProfile,
    Token,
    TokenRefresh,
    LoginRequest,
)
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventConfigUpdate,
    EventResponse,
    EventListResponse,
    EventPublishRequest,
    EventPublishResponse,
)
from app.schemas.template import (
    TemplateCreate,
    TemplateUpdate,
    TemplateResponse,
    TemplateListResponse,
)
from app.schemas.common import (
    HealthResponse,
    ErrorResponse,
    SuccessResponse,
    PaginatedResponse,
)

__all__ = [
    # User
    "UserCreate",
    "UserRegister",
    "UserUpdate",
    "UserResponse",
    "UserProfile",
    "Token",
    "TokenRefresh",
    "LoginRequest",
    # Event
    "EventCreate",
    "EventUpdate",
    "EventConfigUpdate",
    "EventResponse",
    "EventListResponse",
    "EventPublishRequest",
    "EventPublishResponse",
    # Template
    "TemplateCreate",
    "TemplateUpdate",
    "TemplateResponse",
    "TemplateListResponse",
    # Common
    "HealthResponse",
    "ErrorResponse",
    "SuccessResponse",
    "PaginatedResponse",
]
