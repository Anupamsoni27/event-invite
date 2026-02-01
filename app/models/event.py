import uuid
from datetime import datetime, date
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, Date, Text, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.template import Template
    from app.models.custom_domain import CustomDomain


class Event(Base):
    """Event model for wedding/event invitation websites."""

    __tablename__ = "events"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # Owner
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Template
    template_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("templates.id"), nullable=True
    )
    template_version: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    # Event Type
    event_type: Mapped[str] = mapped_column(
        String(30), default="wedding", nullable=False
    )  # wedding, birthday, anniversary, engagement, corporate

    # Slug (subdomain)
    slug: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )

    # Event Details
    title: Mapped[str] = mapped_column(String(200), nullable=True)
    primary_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    # Configuration (JSONB for flexible schema)
    config: Mapped[dict] = mapped_column(
        JSONB, default={}, nullable=False
    )  # sections, theme, sub_events, etc.

    # Status & Lifecycle
    status: Mapped[str] = mapped_column(
        String(20), default="draft", nullable=False
    )  # draft, published, expired

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Analytics
    view_count: Mapped[int] = mapped_column(Integer, default=0)

    # Relationships
    owner: Mapped["User"] = relationship("User", back_populates="events")
    template: Mapped[Optional["Template"]] = relationship("Template")
    custom_domain: Mapped[Optional["CustomDomain"]] = relationship(
        "CustomDomain", back_populates="event", uselist=False
    )

    def __repr__(self) -> str:
        return f"<Event {self.slug}>"

    @property
    def is_published(self) -> bool:
        return self.status == "published"

    @property
    def subdomain_url(self) -> str:
        return f"https://{self.slug}.eventinvite.com"
