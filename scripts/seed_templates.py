"""
Database seeder script to populate initial templates.

Run with: python -m scripts.seed_templates
"""

import asyncio
from pathlib import Path
from sqlalchemy import select
from app.core.database import async_session_maker
from app.models.template import Template

# Template definitions
TEMPLATES = [
    {
        "slug": "classic-elegant",
        "name": "Classic Elegant",
        "description": "A timeless, sophisticated design with gold accents and elegant typography. Perfect for traditional weddings.",
        "event_type": "wedding",
        "tier": "free",
        "status": "active",
        "current_version": "1.0.0",
        "schema": {
            "couple_name": {
                "type": "string",
                "label": "Couple Names",
                "required": True,
            },
            "event_date": {"type": "string", "label": "Wedding Date", "required": True},
            "countdown_date": {
                "type": "date",
                "label": "Countdown Date",
                "required": True,
            },
            "subtitle": {"type": "string", "label": "Subtitle Text"},
            "story_enabled": {"type": "boolean", "label": "Show Our Story Section"},
            "story_text": {"type": "textarea", "label": "Your Story"},
            "venue_name": {"type": "string", "label": "Venue Name", "required": True},
            "venue_address": {"type": "string", "label": "Venue Address"},
            "map_enabled": {"type": "boolean", "label": "Show Google Map"},
            "map_embed_url": {"type": "string", "label": "Google Map Embed URL"},
            "gallery_enabled": {"type": "boolean", "label": "Show Photo Gallery"},
            "gallery_images": {"type": "array", "label": "Gallery Images"},
            "sub_events": {"type": "array", "label": "Wedding Events"},
            "hero_image": {"type": "image", "label": "Hero Background Image"},
        },
        "defaults": {
            "subtitle": "You are cordially invited to the wedding of",
            "story_enabled": True,
            "story_text": "Every love story is beautiful, but ours is my favorite.",
            "map_enabled": False,
            "gallery_enabled": False,
            "is_premium": False,
            "sub_events": [
                {
                    "name": "Mehndi",
                    "icon": "🌸",
                    "date": "Day 1",
                    "time": "6:00 PM",
                    "venue": "Bride's Residence",
                },
                {
                    "name": "Sangeet",
                    "icon": "🎵",
                    "date": "Day 2",
                    "time": "7:00 PM",
                    "venue": "Main Venue",
                },
                {
                    "name": "Wedding",
                    "icon": "💒",
                    "date": "Day 3",
                    "time": "11:00 AM",
                    "venue": "Main Venue",
                },
                {
                    "name": "Reception",
                    "icon": "🎉",
                    "date": "Day 3",
                    "time": "7:00 PM",
                    "venue": "Grand Ballroom",
                },
            ],
        },
        "thumbnail_url": "https://placehold.co/400x300/d4a574/white?text=Classic+Elegant",
    },
    {
        "slug": "modern-minimal",
        "name": "Modern Minimal",
        "description": "Clean lines, minimal design, and contemporary aesthetics. Perfect for modern couples who appreciate simplicity.",
        "event_type": "wedding",
        "tier": "free",
        "status": "active",
        "current_version": "1.0.0",
        "schema": {
            "couple_name": {
                "type": "string",
                "label": "Couple Names",
                "required": True,
            },
            "event_date": {"type": "string", "label": "Wedding Date", "required": True},
            "countdown_date": {
                "type": "date",
                "label": "Countdown Date",
                "required": True,
            },
            "venue_name": {"type": "string", "label": "Venue Name", "required": True},
            "venue_address": {"type": "string", "label": "Venue Address"},
            "sub_events": {"type": "array", "label": "Timeline Events"},
            "hero_image": {"type": "image", "label": "Hero Image"},
            "hashtag": {"type": "string", "label": "Wedding Hashtag"},
        },
        "defaults": {"is_premium": False},
        "thumbnail_url": "https://placehold.co/400x300/1a1a1a/white?text=Modern+Minimal",
    },
    {
        "slug": "garden-party",
        "name": "Garden Party",
        "description": "Fresh sage green theme with split-screen layout. Ideal for outdoor and garden weddings.",
        "event_type": "wedding",
        "tier": "free",
        "status": "active",
        "current_version": "1.0.0",
        "schema": {
            "couple_name": {
                "type": "string",
                "label": "Couple Names",
                "required": True,
            },
            "event_date": {"type": "string", "label": "Wedding Date", "required": True},
            "venue_name": {"type": "string", "label": "Venue Name", "required": True},
            "venue_address": {"type": "string", "label": "Venue Address"},
            "dress_code": {"type": "string", "label": "Dress Code"},
            "sub_events": {"type": "array", "label": "Schedule"},
            "hero_image": {"type": "image", "label": "Couple Photo"},
            "map_embed_url": {"type": "string", "label": "Map URL"},
        },
        "defaults": {"is_premium": False, "dress_code": "Formal Attire"},
        "thumbnail_url": "https://placehold.co/400x300/7d9a78/white?text=Garden+Party",
    },
    {
        "slug": "floral-romance",
        "name": "Floral Romance",
        "description": "Beautiful floral patterns with romantic pastel colors. Features animated flower petals falling across the screen.",
        "event_type": "wedding",
        "tier": "premium",
        "status": "active",
        "current_version": "1.0.0",
        "schema": {
            "couple_name": {
                "type": "string",
                "label": "Couple Names",
                "required": True,
            },
            "event_date": {"type": "string", "label": "Wedding Date", "required": True},
            "venue_name": {"type": "string", "label": "Venue Name", "required": True},
            "venue_address": {"type": "string", "label": "Venue Address"},
            "invitation_text": {"type": "textarea", "label": "Invitation Text"},
            "sub_events": {"type": "array", "label": "Events"},
            "gallery_enabled": {"type": "boolean", "label": "Enable Gallery"},
            "gallery_images": {"type": "array", "label": "Gallery Photos"},
            "rsvp_email": {"type": "string", "label": "RSVP Email"},
            "rsvp_date": {"type": "string", "label": "RSVP Deadline"},
        },
        "defaults": {"is_premium": True, "gallery_enabled": False},
        "thumbnail_url": "https://placehold.co/400x300/f8b4c4/white?text=Floral+Romance",
    },
    {
        "slug": "royal-elegance",
        "name": "Royal Elegance",
        "description": "Regal navy and gold design with ornate borders. Perfect for grand, luxurious celebrations.",
        "event_type": "wedding",
        "tier": "premium",
        "status": "active",
        "current_version": "1.0.0",
        "schema": {
            "couple_name": {
                "type": "string",
                "label": "Couple Names",
                "required": True,
            },
            "event_date": {"type": "string", "label": "Wedding Date", "required": True},
            "countdown_date": {
                "type": "date",
                "label": "Countdown Date",
                "required": True,
            },
            "subtitle": {"type": "string", "label": "Tagline"},
            "venue_name": {"type": "string", "label": "Venue Name", "required": True},
            "venue_address": {"type": "string", "label": "Venue Address"},
            "sub_events": {"type": "array", "label": "Festivities"},
            "gallery_enabled": {"type": "boolean", "label": "Enable Gallery"},
            "gallery_images": {"type": "array", "label": "Gallery"},
            "rsvp_email": {"type": "string", "label": "RSVP Email"},
            "rsvp_date": {"type": "string", "label": "RSVP By"},
            "map_embed_url": {"type": "string", "label": "Map URL"},
        },
        "defaults": {"is_premium": True, "subtitle": "A Royal Celebration of Love"},
        "thumbnail_url": "https://placehold.co/400x300/1a1a3e/daa520?text=Royal+Elegance",
    },
]


async def seed_templates():
    """Seed initial templates into database."""
    templates_dir = Path(__file__).parent.parent / "templates" / "wedding"

    async with async_session_maker() as db:
        for template_data in TEMPLATES:
            # Check if exists
            result = await db.execute(
                select(Template).where(Template.slug == template_data["slug"])
            )
            existing = result.scalar_one_or_none()

            if existing:
                print(f"⏭️  Template '{template_data['slug']}' exists, skipping...")
                continue

            # Load HTML/CSS
            html_file = templates_dir / f"{template_data['slug']}.html"
            css_file = templates_dir / f"{template_data['slug']}.css"

            template_data["html_template"] = (
                html_file.read_text()
                if html_file.exists()
                else "<h1>{{ couple_name }}</h1>"
            )
            template_data["css_styles"] = (
                css_file.read_text()
                if css_file.exists()
                else "body { font-family: sans-serif; }"
            )
            template_data["preview_urls"] = []

            # Create
            template = Template(**template_data)
            db.add(template)
            print(f"✅ Created: {template_data['name']} ({template_data['tier']})")

        await db.commit()
        print("\n🎉 Template seeding complete!")


if __name__ == "__main__":
    asyncio.run(seed_templates())
