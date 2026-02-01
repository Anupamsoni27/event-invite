from typing import List, Optional
from fastapi import APIRouter, HTTPException, status, Query
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.models.template import Template
from app.schemas.template import TemplateListResponse, TemplateResponse

router = APIRouter(prefix="/templates", tags=["Templates"])


@router.get("", response_model=List[TemplateListResponse])
async def list_templates(
    db: DbSession,
    event_type: Optional[str] = Query(None),
    tier: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
):
    """List available templates (public endpoint for gallery)."""
    query = select(Template).where(
        Template.status == "active", Template.is_visible == True
    )

    if event_type:
        query = query.where(Template.event_type == event_type)

    if tier:
        query = query.where(Template.tier == tier)

    query = query.order_by(Template.usage_count.desc()).offset(skip).limit(limit)

    result = await db.execute(query)
    templates = result.scalars().all()

    return templates


@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(template_id: str, db: DbSession):
    """Get template details."""
    result = await db.execute(
        select(Template).where(
            Template.id == template_id,
            Template.status == "active",
            Template.is_visible == True,
        )
    )
    template = result.scalar_one_or_none()

    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Template not found"
        )

    return template
