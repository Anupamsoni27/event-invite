"""
Email Service

Handles transactional emails using Resend.
"""

from typing import Optional, List
import resend
from app.core.config import get_settings

settings = get_settings()

# Initialize Resend
resend.api_key = settings.resend_api_key


class EmailService:
    """Service for sending transactional emails."""

    def __init__(self):
        self.from_email = "Event Invite <noreply@eventinvite.com>"

    async def send_email(
        self,
        to: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
    ) -> bool:
        """
        Send an email.

        Args:
            to: Recipient email
            subject: Email subject
            html_content: HTML body
            text_content: Plain text body (optional)

        Returns:
            True if sent successfully
        """
        try:
            params = {
                "from": self.from_email,
                "to": [to],
                "subject": subject,
                "html": html_content,
            }

            if text_content:
                params["text"] = text_content

            resend.Emails.send(params)
            return True
        except Exception as e:
            print(f"Email send failed: {e}")
            return False

    async def send_welcome_email(self, to: str, name: str) -> bool:
        """Send welcome email after registration."""
        subject = "Welcome to Ki Shaadi! 🎉"
        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #d4a574;">Welcome, {name}!</h1>
            <p>Thank you for joining Ki Shaadi - the easiest way to create beautiful event invitation websites.</p>
            <p>You can now:</p>
            <ul>
                <li>✨ Create stunning wedding invitations</li>
                <li>📱 Share your event link with guests</li>
                <li>🎨 Choose from beautiful templates</li>
            </ul>
            <p>
                <a href="https://eventinvite.com/dashboard" 
                   style="background: #d4a574; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                    Create Your First Event
                </a>
            </p>
            <p style="color: #666; margin-top: 30px;">
                With love,<br>
                The Ki Shaadi Team
            </p>
        </div>
        """
        return await self.send_email(to, subject, html)

    async def send_event_published_email(
        self, to: str, event_title: str, event_url: str
    ) -> bool:
        """Send notification when event is published."""
        subject = f"🎉 Your event '{event_title}' is now live!"
        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #d4a574;">Your Event is Live!</h1>
            <p>Great news! Your event <strong>{event_title}</strong> has been published.</p>
            <p>Share this link with your guests:</p>
            <p style="background: #f5f5f5; padding: 15px; border-radius: 6px; word-break: break-all;">
                <a href="{event_url}">{event_url}</a>
            </p>
            <p>
                <a href="{event_url}" 
                   style="background: #d4a574; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                    View Your Event
                </a>
            </p>
        </div>
        """
        return await self.send_email(to, subject, html)

    async def send_domain_ready_email(self, to: str, domain: str) -> bool:
        """Send notification when custom domain is ready."""
        subject = f"🌐 Your domain {domain} is now active!"
        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #d4a574;">Domain Connected!</h1>
            <p>Your custom domain <strong>{domain}</strong> is now live and ready to use.</p>
            <p>Your guests can now visit:</p>
            <p style="background: #f5f5f5; padding: 15px; border-radius: 6px;">
                <a href="https://{domain}" style="font-size: 18px;">https://{domain}</a>
            </p>
            <p>SSL certificate has been automatically configured for secure access.</p>
        </div>
        """
        return await self.send_email(to, subject, html)


# Singleton instance
email_service = EmailService()
