# Export all models for easy imports
from app.models.user import User
from app.models.event import Event
from app.models.template import Template
from app.models.custom_domain import CustomDomain

__all__ = [
    "User",
    "Event",
    "Template",
    "CustomDomain",
]
