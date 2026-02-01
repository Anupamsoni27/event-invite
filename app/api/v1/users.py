from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select, func

from app.core.deps import CurrentUser, DbSession
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.models.event import Event
from app.schemas.user import (
    UserResponse,
    UserProfile,
    UserUpdate,
    UserPasswordUpdate,
)
from app.schemas.common import SuccessResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(current_user: CurrentUser, db: DbSession):
    """Get current user's profile with event count."""
    # Get event count
    result = await db.execute(
        select(func.count()).select_from(Event).where(Event.owner_id == current_user.id)
    )
    event_count = result.scalar() or 0

    return UserProfile(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        phone=current_user.phone,
        role=current_user.role,
        tier=current_user.tier,
        is_active=current_user.is_active,
        is_verified=current_user.is_verified,
        created_at=current_user.created_at,
        event_count=event_count,
    )


@router.patch("/me", response_model=UserResponse)
async def update_current_user(
    user_data: UserUpdate, current_user: CurrentUser, db: DbSession
):
    """Update current user's profile."""
    update_data = user_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(current_user, field, value)

    await db.commit()
    await db.refresh(current_user)

    return current_user


@router.post("/me/password", response_model=SuccessResponse)
async def change_password(
    password_data: UserPasswordUpdate, current_user: CurrentUser, db: DbSession
):
    """Change current user's password."""
    # Verify current password
    if not verify_password(
        password_data.current_password, current_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    # Update password
    current_user.hashed_password = get_password_hash(password_data.new_password)
    await db.commit()

    return SuccessResponse(message="Password updated successfully")
