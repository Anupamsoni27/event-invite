import uuid
from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base

if TYPE_CHECKING:
    from app.models.event import Event


class CustomDomain(Base):
    """Custom domain model for premium users."""

    __tablename__ = "custom_domains"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # Event relationship
    event_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("events.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    # Domain info
    domain: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )

    # Status
    status: Mapped[str] = mapped_column(
        String(20), default="pending", nullable=False
    )  # pending, active, failed
    ssl_status: Mapped[str] = mapped_column(
        String(20), default="pending", nullable=False
    )  # pending, issued, failed

    # Provider info (for renewal tracking)
    registrar: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    registrar_order_id: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Relationships
    event: Mapped["Event"] = relationship("Event", back_populates="custom_domain")

    def __repr__(self) -> str:
        return f"<CustomDomain {self.domain}>"

    @property
    def is_active(self) -> bool:
        return self.status == "active" and self.ssl_status == "issued"
