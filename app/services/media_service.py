"""
Media Service

Handles file uploads to Cloudflare R2 storage.
"""

import uuid
import mimetypes
from typing import Optional, Tuple
from datetime import datetime, timedelta
import boto3
from botocore.config import Config
from app.core.config import get_settings

settings = get_settings()


class MediaService:
    """Service for handling media uploads to Cloudflare R2."""

    def __init__(self):
        self.bucket = settings.r2_bucket
        self.client = boto3.client(
            "s3",
            endpoint_url=settings.r2_endpoint,
            aws_access_key_id=settings.r2_access_key_id,
            aws_secret_access_key=settings.r2_secret_access_key,
            config=Config(signature_version="s3v4"),
            region_name="auto",
        )

    def _generate_key(self, event_id: str, filename: str) -> str:
        """Generate unique storage key for file."""
        ext = filename.split(".")[-1] if "." in filename else "jpg"
        unique_id = uuid.uuid4().hex[:8]
        timestamp = datetime.utcnow().strftime("%Y%m%d")
        return f"events/{event_id}/{timestamp}_{unique_id}.{ext}"

    async def upload_file(
        self,
        event_id: str,
        file_content: bytes,
        filename: str,
        content_type: Optional[str] = None,
    ) -> str:
        """
        Upload a file to R2 storage.

        Args:
            event_id: UUID of the event
            file_content: File bytes
            filename: Original filename
            content_type: MIME type (auto-detected if not provided)

        Returns:
            Public URL of uploaded file
        """
        # Generate storage key
        key = self._generate_key(str(event_id), filename)

        # Auto-detect content type if not provided
        if not content_type:
            content_type, _ = mimetypes.guess_type(filename)
            content_type = content_type or "application/octet-stream"

        # Upload to R2
        self.client.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=file_content,
            ContentType=content_type,
            # Make publicly readable
            ACL="public-read",
        )

        # Return public URL
        return self._get_public_url(key)

    def _get_public_url(self, key: str) -> str:
        """Get public URL for a stored file."""
        # Cloudflare R2 public URL format
        # You'll configure this as a custom domain in Cloudflare
        return f"https://media.eventinvite.com/{key}"

    def generate_presigned_upload_url(
        self, event_id: str, filename: str, content_type: str, expires_in: int = 3600
    ) -> Tuple[str, str]:
        """
        Generate a pre-signed URL for client-side upload.

        Args:
            event_id: UUID of the event
            filename: Filename to upload
            content_type: MIME type of file
            expires_in: URL expiration in seconds (default 1 hour)

        Returns:
            Tuple of (presigned_url, final_public_url)
        """
        key = self._generate_key(str(event_id), filename)

        presigned_url = self.client.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": self.bucket,
                "Key": key,
                "ContentType": content_type,
            },
            ExpiresIn=expires_in,
        )

        public_url = self._get_public_url(key)

        return presigned_url, public_url

    async def delete_file(self, url: str) -> bool:
        """
        Delete a file from R2 storage.

        Args:
            url: Public URL of the file

        Returns:
            True if deleted successfully
        """
        # Extract key from URL
        key = url.replace("https://media.eventinvite.com/", "")

        try:
            self.client.delete_object(Bucket=self.bucket, Key=key)
            return True
        except Exception:
            return False


# Singleton instance
media_service = MediaService()
