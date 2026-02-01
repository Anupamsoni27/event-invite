"""
Media API routes for file uploads.
"""

from typing import Annotated
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from pydantic import BaseModel

from app.core.deps import CurrentUser, DbSession
from app.services.media_service import media_service

router = APIRouter(prefix="/media", tags=["Media"])


class PresignedUrlRequest(BaseModel):
    filename: str
    content_type: str
    event_id: str


class PresignedUrlResponse(BaseModel):
    upload_url: str
    public_url: str


class UploadResponse(BaseModel):
    url: str
    filename: str


# Max file size: 10MB
MAX_FILE_SIZE = 10 * 1024 * 1024

# Allowed content types
ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "audio/mpeg",
    "audio/mp3",
}


@router.post("/presigned-url", response_model=PresignedUrlResponse)
async def get_presigned_upload_url(
    request: PresignedUrlRequest, current_user: CurrentUser, db: DbSession
):
    """
    Get a pre-signed URL for direct client-side upload to R2.

    This is the recommended approach for large files.
    """
    # Validate content type
    if request.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Content type {request.content_type} not allowed",
        )

    # TODO: Validate event ownership

    upload_url, public_url = media_service.generate_presigned_upload_url(
        event_id=request.event_id,
        filename=request.filename,
        content_type=request.content_type,
    )

    return PresignedUrlResponse(upload_url=upload_url, public_url=public_url)


@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    event_id: str,
    file: Annotated[UploadFile, File()],
    current_user: CurrentUser,
    db: DbSession,
):
    """
    Upload a file directly through the API.

    For smaller files (< 10MB). For larger files, use pre-signed URLs.
    """
    # Validate file size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds 10MB limit",
        )

    # Validate content type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Content type {file.content_type} not allowed",
        )

    # TODO: Validate event ownership

    # Upload to R2
    url = await media_service.upload_file(
        event_id=event_id,
        file_content=content,
        filename=file.filename or "upload",
        content_type=file.content_type,
    )

    return UploadResponse(url=url, filename=file.filename or "upload")
