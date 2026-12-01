from typing import Optional
import asyncio
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.models import ContactInfo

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


async def send_welcome_email(
    recipient_email: str,
    user_name: str,
    plan_name: str,
    plan_price: float,
    plan_devices: int,
    plan_desc: str
):
    """Asynchronously dispatches a congratulatory welcome email featuring the popular package."""
    subject = "Welcome to Multicable BD! 🎉 Congratulations & Special Package Offer"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Welcome to Multicable BD</title>
        <style>
            body {{
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 20px;
                color: #334155;
            }}
            .card {{
                max-width: 560px;
                margin: 0 auto;
                background: #ffffff;
                border-radius: 24px;
                overflow: hidden;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
                border: 1px solid #e2e8f0;
            }}
            .header {{
                background: #1b2533;
                padding: 36px 24px;
                text-align: center;
                color: #ffffff;
            }}
            .brand-title {{
                font-size: 26px;
                font-weight: 900;
                letter-spacing: -0.5px;
                margin: 0;
            }}
            .brand-title span {{
                color: #f58220;
            }}
            .content {{
                padding: 36px 30px;
            }}
            .greeting {{
                font-size: 20px;
                font-weight: 800;
                color: #0f172a;
                margin-bottom: 14px;
            }}
            .package-box {{
                background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
                border: 2px solid #f58220;
                border-radius: 20px;
                padding: 24px;
                margin: 24px 0;
                text-align: left;
            }}
            .package-badge {{
                display: inline-block;
                background: #f58220;
                color: #ffffff;
                font-size: 11px;
                font-weight: 900;
                text-transform: uppercase;
                letter-spacing: 1px;
                padding: 4px 12px;
                border-radius: 50px;
                margin-bottom: 12px;
            }}
            .package-title {{
                font-size: 22px;
                font-weight: 900;
                color: #0f172a;
                margin: 0 0 6px 0;
            }}
            .package-price {{
                font-size: 28px;
                font-weight: 900;
                color: #f58220;
                margin-bottom: 10px;
            }}
            .package-desc {{
                font-size: 13px;
                color: #475569;
                line-height: 1.5;
                margin-bottom: 16px;
            }}
            .btn {{
                display: block;
                background: #f58220;
                color: #ffffff;
                text-align: center;
                text-decoration: none;
                font-weight: 800;
                font-size: 14px;
                padding: 14px 24px;
                border-radius: 14px;
                margin-top: 20px;
                box-shadow: 0 4px 14px rgba(245, 130, 32, 0.3);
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
                <div class="greeting">Congratulations & Welcome, {user_name}! 🎉</div>
                <p>We are absolutely thrilled to welcome you to <strong>Multicable BD</strong>! Your account has been successfully created.</p>
                
                <p>To help you get the ultimate streaming experience, we recommend our platform's most popular package:</p>
                
                <div class="package-box">
                    <span class="package-badge">⭐ Most Popular Choice</span>
                    <div class="package-title">{plan_name}</div>
                    <div class="package-price">${plan_price:.2f}</div>
                    <div class="package-desc">{plan_desc}</div>
                    <div style="font-size: 12px; font-weight: 700; color: #1e293b;">
                        📺 Supported Devices: <strong>{plan_devices} Concurrent Screen(s)</strong>
                    </div>
                </div>

                <a href="https://multicablebd.com/packages" class="btn">Explore All Packages &amp; Subscribe Now</a>
            </div>
            <div class="footer">
                &copy; 2026 Multicable BD. All rights reserved.<br>
                Need help? Contact support at <a href="mailto:support@multicablebd.com" style="color: #64748b;">support@multicablebd.com</a>.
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


async def send_contact_inquiry_email(
    db_session: Optional[AsyncSession] = None,
    sender_name: str = "",
    sender_email: str = "",
    sender_phone: Optional[str] = None,
    subject: str = "",
    message: str = ""
):
    """Asynchronously dispatches a customer contact inquiry notification email to support and info company emails."""
    recipients = ["support@multicablebd.com", "info@multicablebd.com"]

    if db_session:
        try:
            result = await db_session.execute(select(ContactInfo).order_by(ContactInfo.id.desc()))
            info = result.scalars().first()
            if info:
                if info.email_1 and info.email_1 not in recipients:
                    recipients.append(info.email_1)
                if info.email_2 and info.email_2 not in recipients:
                    recipients.append(info.email_2)
        except Exception:
            pass

    email_subject = f"New Support Inquiry: {subject}"
    formatted_message = message.replace("\n", "<br>") if message else ""

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>New Customer Contact Inquiry</title>
        <style>
            body {{
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 20px;
                color: #334155;
            }}
            .card {{
                max-width: 560px;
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
            .heading {{
                font-size: 18px;
                font-weight: 800;
                color: #0f172a;
                margin-bottom: 16px;
            }}
            .info-box {{
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 16px;
                padding: 20px;
                margin-bottom: 20px;
            }}
            .info-row {{
                font-size: 13px;
                margin-bottom: 8px;
            }}
            .info-row strong {{
                color: #0f172a;
            }}
            .message-box {{
                background: #fff7ed;
                border-left: 4px solid #f58220;
                padding: 16px;
                border-radius: 0 12px 12px 0;
                font-size: 14px;
                color: #334155;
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
                <h1 class="brand-title">Multicable <span>BD</span> — Support Desk</h1>
            </div>
            <div class="content">
                <div class="heading">📩 New Customer Inquiry Received</div>
                
                <div class="info-box">
                    <div class="info-row"><strong>Name:</strong> {sender_name}</div>
                    <div class="info-row"><strong>Email:</strong> <a href="mailto:{sender_email}" style="color: #f58220;">{sender_email}</a></div>
                    <div class="info-row"><strong>Phone:</strong> {sender_phone or "Not provided"}</div>
                    <div class="info-row"><strong>Subject:</strong> {subject}</div>
                </div>

                <div style="font-size: 12px; font-weight: 800; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px;">Message Content:</div>
                <div class="message-box">
                    {formatted_message}
                </div>
            </div>
            <div class="footer">
                &copy; 2026 Multicable BD Admin System. All rights reserved.
            </div>
        </div>
    </body>
    </html>
    """

    for recipient_email in recipients:
        await asyncio.to_thread(
            _send_email_sync,
            recipient_email,
            email_subject,
            html_content,
            sender_email=settings.SMTP_SUPPORT_USER or settings.SMTP_USER,
            sender_password=settings.SMTP_SUPPORT_PASSWORD or settings.SMTP_PASSWORD
        )
