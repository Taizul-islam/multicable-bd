from typing import Optional
import asyncio
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.core.config import settings

logger = logging.getLogger("uvicorn")


def _send_email_sync(recipient_email: str, subject: str, html_content: str, sender_email: Optional[str] = None, sender_password: Optional[str] = None):
    """Synchronous SMTP email delivery."""
    mail_user = sender_email or settings.SMTP_USER
    mail_pass = sender_password or settings.SMTP_PASSWORD
    from_email = sender_email or settings.EMAILS_FROM_EMAIL

    if not mail_user or not mail_pass:
        logger.warning(
            f"[SMTP Notice] SMTP user or password is not set. "
            f"Skipping actual SMTP dispatch to {recipient_email}."
        )
        return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{settings.EMAILS_FROM_NAME} <{from_email}>"
    msg["To"] = recipient_email

    html_part = MIMEText(html_content, "html")
    msg.attach(html_part)

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(mail_user, mail_pass)
            server.sendmail(from_email, [recipient_email], msg.as_string())
        logger.info(f"Successfully sent email to {recipient_email} from {from_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {recipient_email}: {e}")
        return False


async def send_reset_password_email(recipient_email: str, user_name: str, reset_code: str):
    """Asynchronously dispatches a branded HTML password reset PIN email."""
    subject = "Multicable BD - Password Reset Verification Code"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Password Reset Verification Code</title>
        <style>
            body {{
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 20px;
                color: #334155;
            }}
            .card {{
                max-width: 520px;
                margin: 0 auto;
                background: #ffffff;
                border-radius: 24px;
                overflow: hidden;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
                border: 1px solid #e2e8f0;
            }}
            .header {{
                background: #1b2533;
                padding: 32px 24px;
                text-align: center;
                color: #ffffff;
            }}
            .brand-title {{
                font-size: 24px;
                font-weight: 900;
                letter-spacing: -0.5px;
                margin: 0;
            }}
            .brand-title span {{
                color: #f58220;
            }}
            .content {{
                padding: 32px 28px;
            }}
            .greeting {{
                font-size: 18px;
                font-weight: 800;
                color: #0f172a;
                margin-bottom: 12px;
            }}
            .code-box {{
                background: #fff7ed;
                border: 2px dashed #f58220;
                border-radius: 16px;
                padding: 20px;
                text-align: center;
                margin: 24px 0;
            }}
            .code-number {{
                font-size: 36px;
                font-weight: 900;
                letter-spacing: 8px;
                color: #f58220;
                margin: 0;
            }}
            .warning {{
                font-size: 12px;
                color: #64748b;
                line-height: 1.6;
                margin-top: 16px;
            }}
            .footer {{
                background: #f1f5f9;
                padding: 20px;
                text-align: center;
                font-size: 11px;
                color: #94a3b8;
                border-top: 1px solid #e2e8f0;
            }}
        </style>
    </head>
    <body>
        <div class="card">
            <div class="header">
                <h1 class="brand-title">Multicable <span>BD</span></h1>
            </div>
            <div class="content">
                <div class="greeting">Hello, {user_name}!</div>
                <p>We received a request to reset the password for your Multicable BD account.</p>
                
                <p>Please enter the following 6-digit verification code on the password reset page:</p>
                
                <div class="code-box">
                    <div class="code-number">{reset_code}</div>
                </div>

                <p class="warning">
                    ⚠️ <strong>Note:</strong> This verification code will expire in <strong>15 minutes</strong>.<br>
                    If you did not request a password reset, please ignore this email or contact support at <a href="mailto:support@multicablebd.com" style="color: #f58220;">support@multicablebd.com</a>.
                </p>
            </div>
            <div class="footer">
                &copy; 2026 Multicable BD. All rights reserved.
            </div>
        </div>
    </body>
    </html>
    """

    await asyncio.to_thread(
        _send_email_sync,
        recipient_email,
        subject,
        html_content,
        sender_email=settings.SMTP_NOREPLY_USER,
        sender_password=settings.SMTP_NOREPLY_PASSWORD
    )
