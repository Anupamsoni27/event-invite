import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, Text, Integer, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class Template(Base):
    """Template model for event page designs."""

    __tablename__ = "templates"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # Identity
    slug: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Categorization
    event_type: Mapped[str] = mapped_column(
        String(30), default="wedding", nullable=False
    )
    tier: Mapped[str] = mapped_column(
        String(20), default="free", nullable=False
    )  # free, premium

    # Lifecycle
    status: Mapped[str] = mapped_column(
        String(20), default="draft", nullable=False
    )  # draft, review, active, deprecated
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True)

    # Version
    current_version: Mapped[str] = mapped_column(
        String(20), default="1.0.0", nullable=False
    )

    # Schema & Defaults (JSONB)
    schema: Mapped[dict] = mapped_column(
        JSONB, default={}, nullable=False
    )  # Field definitions
    defaults: Mapped[dict] = mapped_column(
        JSONB, default={}, nullable=False
    )  # Default values

    # Template Content
    html_template: Mapped[str] = mapped_column(Text, nullable=False)
    css_styles: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Media
    thumbnail_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    preview_urls: Mapped[list] = mapped_column(JSONB, default=[])

    # Metadata
    template_metadata: Mapped[dict] = mapped_column(JSONB, default={})
    usage_count: Mapped[int] = mapped_column(Integer, default=0)

    # Admin
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )
    published_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    def __repr__(self) -> str:
        return f"<Template {self.slug}>"

    @property
    def is_active(self) -> bool:
        return self.status == "active" and self.is_visible
