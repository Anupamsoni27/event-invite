from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.core.deps import CurrentUser, DbSession
from app.models.event import Event
from app.models.template import Template
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventConfigUpdate,
    EventResponse,
    EventListResponse,
    EventPublishResponse,
)
from app.schemas.common import SuccessResponse

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("", response_model=List[EventListResponse])
async def list_events(
    current_user: CurrentUser,
    db: DbSession,
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
):
    """List current user's events."""
    query = select(Event).where(Event.owner_id == current_user.id)

    if status_filter:
        query = query.where(Event.status == status_filter)

    query = query.order_by(Event.created_at.desc()).offset(skip).limit(limit)

    result = await db.execute(query)
    events = result.scalars().all()

    return events


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
async def create_event(
    event_data: EventCreate, current_user: CurrentUser, db: DbSession
):
    """Create a new event."""
    # Check slug uniqueness
    result = await db.execute(select(Event).where(Event.slug == event_data.slug))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already taken"
        )

    # Validate template if provided
    template_version = None
    if event_data.template_id:
        result = await db.execute(
            select(Template).where(
                Template.id == event_data.template_id,
                Template.status == "active",
                Template.is_visible == True,
            )
        )
        template = result.scalar_one_or_none()
        if not template:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Template not found or not available",
            )

        # Check tier access
        if template.tier == "premium" and current_user.tier != "premium":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Premium template requires premium subscription",
            )

        template_version = template.current_version

    # Create event
    event = Event(
        owner_id=current_user.id,
        slug=event_data.slug,
        title=event_data.title,
        event_type=event_data.event_type,
        primary_date=event_data.primary_date,
        template_id=event_data.template_id,
        template_version=template_version,
        config={},
    )

    db.add(event)
    await db.commit()
    await db.refresh(event)

    return event


@router.get("/{event_id}", response_model=EventResponse)
async def get_event(event_id: str, current_user: CurrentUser, db: DbSession):
    """Get event by ID."""
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.owner_id == current_user.id)
    )
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    return event


@router.patch("/{event_id}", response_model=EventResponse)
async def update_event(
    event_id: str, event_data: EventUpdate, current_user: CurrentUser, db: DbSession
):
    """Update event basic info."""
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.owner_id == current_user.id)
    )
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    # Update allowed fields
    update_data = event_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(event, field, value)

    await db.commit()
    await db.refresh(event)

    return event


@router.put("/{event_id}/config", response_model=EventResponse)
async def update_event_config(
    event_id: str,
    config_data: EventConfigUpdate,
    current_user: CurrentUser,
    db: DbSession,
):
    """Update event configuration (sections, theme, etc.)."""
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.owner_id == current_user.id)
    )
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    # Merge config
    current_config = event.config or {}
    current_config.update(config_data.config)
    event.config = current_config

    await db.commit()
    await db.refresh(event)

    return event


@router.post("/{event_id}/publish", response_model=EventPublishResponse)
async def publish_event(event_id: str, current_user: CurrentUser, db: DbSession):
    """Publish an event (make it live)."""
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.owner_id == current_user.id)
    )
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    if event.status == "published":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Event is already published"
        )

    # Validate required fields
    errors = []
    if not event.template_id:
        errors.append("Template must be selected")
    if not event.primary_date:
        errors.append("Event date is required")

    if errors:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"message": "Validation failed", "errors": errors},
        )

    # Publish
    event.status = "published"
    event.published_at = datetime.utcnow()

    # Set expiry (1 year for premium, 6 months for free)
    if current_user.tier == "premium":
        event.expires_at = event.published_at + timedelta(days=365)
    else:
        event.expires_at = event.published_at + timedelta(days=180)

    await db.commit()
    await db.refresh(event)

    return EventPublishResponse(
        success=True,
        message="Event published successfully!",
        subdomain_url=event.subdomain_url,
    )


@router.delete("/{event_id}", response_model=SuccessResponse)
async def delete_event(event_id: str, current_user: CurrentUser, db: DbSession):
    """Delete an event."""
    result = await db.execute(
        select(Event).where(Event.id == event_id, Event.owner_id == current_user.id)
    )
    event = result.scalar_one_or_none()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
        )

    await db.delete(event)
    await db.commit()

    return SuccessResponse(message="Event deleted successfully")
