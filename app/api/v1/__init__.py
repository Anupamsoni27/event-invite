from fastapi import APIRouter
from app.api.v1 import auth, users, events, templates, media, public

router = APIRouter(prefix="/api/v1")

# Include all routers
router.include_router(auth.router)
router.include_router(users.router)
router.include_router(events.router)
router.include_router(templates.router)
router.include_router(media.router)
router.include_router(public.router)
