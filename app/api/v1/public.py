"""
Public API routes for rendering event pages.

These endpoints are accessed by guests viewing published events.
"""

from fastapi import APIRouter, HTTPException, status, Response
from fastapi.responses import HTMLResponse
from sqlalchemy import select

from app.core.database import get_db, async_session_maker
from app.models.event import Event
from app.models.template import Template
from app.services.template_renderer import renderer

router = APIRouter(prefix="/public", tags=["Public"])


@router.get("/events/{slug}", response_class=HTMLResponse)
async def render_event_page(slug: str):
    """
    Render a published event page by slug.

    This is the main public endpoint that serves event invitation pages.
    """
    async with async_session_maker() as db:
        # Get event by slug
        result = await db.execute(
            select(Event).where(Event.slug == slug, Event.status == "published")
        )
        event = result.scalar_one_or_none()

        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found or not published",
            )

        # Get template
        if not event.template_id:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Event has no template assigned",
            )

        result = await db.execute(
            select(Template).where(Template.id == event.template_id)
        )
        template = result.scalar_one_or_none()

        if not template:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Template not found",
            )

        # Increment view count
        event.view_count += 1
        await db.commit()

        # Build template context with event data
        config = build_template_context(event)

        # Render the page
        html = renderer.render(
            html_template=template.html_template,
            css_styles=template.css_styles,
            config=config,
            defaults=template.defaults,
        )

        return HTMLResponse(content=html)


def build_template_context(event: Event) -> dict:
    """
    Build template context by merging event fields with config.
    Maps database fields to template variable names.
    """
    config = event.config.copy() if event.config else {}

    # Format primary_date for templates
    if event.primary_date:
        # Format as readable date (e.g., "April 15, 2026")
        formatted_date = event.primary_date.strftime("%B %d, %Y")
        iso_date = event.primary_date.isoformat()

        # Map to template variables
        if "event_date" not in config or not config["event_date"]:
            config["event_date"] = formatted_date
        if "countdown_date" not in config or not config["countdown_date"]:
            config["countdown_date"] = iso_date

    # Use title as couple_name if not set
    if "couple_name" not in config or not config["couple_name"]:
        if event.title:
            # Extract names from title like "Rahul & Priya Wedding"
            config["couple_name"] = event.title.replace(" Wedding", "").replace(
                " Engagement", ""
            )

    return config


@router.get("/events/{slug}/preview", response_class=HTMLResponse)
async def preview_event_page(slug: str):
    """
    Preview an event page (works for draft events too).

    Used for the in-dashboard preview functionality.
    """
    async with async_session_maker() as db:
        # Get event by slug (any status)
        result = await db.execute(select(Event).where(Event.slug == slug))
        event = result.scalar_one_or_none()

        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
            )

        # Get template
        if not event.template_id:
            # Return a placeholder page
            return HTMLResponse(
                content="""
            <html>
            <head><title>Select a Template</title></head>
            <body style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: Arial;">
                <div style="text-align: center;">
                    <h1>No Template Selected</h1>
                    <p>Please select a template to preview your event.</p>
                </div>
            </body>
            </html>
            """
            )

        result = await db.execute(
            select(Template).where(Template.id == event.template_id)
        )
        template = result.scalar_one_or_none()

        if not template:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Template not found",
            )

        # Build template context with event data
        config = build_template_context(event)

        # Render preview (with placeholders for empty fields)
        html = renderer.render_preview(
            html_template=template.html_template,
            css_styles=template.css_styles,
            config=config,
            defaults=template.defaults,
        )

        return HTMLResponse(content=html)


@router.get("/events/{slug}/json")
async def get_event_data(slug: str):
    """
    Get event data as JSON.

    Useful for client-side rendering or SPAs.
    """
    async with async_session_maker() as db:
        result = await db.execute(
            select(Event).where(Event.slug == slug, Event.status == "published")
        )
        event = result.scalar_one_or_none()

        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Event not found"
            )

        return {
            "slug": event.slug,
            "title": event.title,
            "event_type": event.event_type,
            "primary_date": str(event.primary_date) if event.primary_date else None,
            "config": event.config,
        }
