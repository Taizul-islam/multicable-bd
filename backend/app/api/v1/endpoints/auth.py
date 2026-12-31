import random
import uuid
import logging
from typing import Optional, List
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models import User, UserSubscription, Plan, UserDeviceSession
from app.core.security import hash_password, verify_password, create_access_token
from app.core.email import send_reset_password_email, send_welcome_email

logger = logging.getLogger("uvicorn")
from app.schemas.user import (
    UserLoginRequest,
    UserRegisterRequest,
    SocialLoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    GenericMessageResponse,
    UserProfileResponse,
    UserSubscriptionStatusResponse,
    UserDeviceItem,
    DeviceHeartbeatRequest,
    DeviceHeartbeatResponse,
    AuthErrorResponse,
)

router = APIRouter()


@router.post(
    "/login",
    response_model=UserProfileResponse,
    responses={401: {"model": AuthErrorResponse}},
    summary="User Login Endpoint",
)
async def login(payload: UserLoginRequest, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()

    logger.info(f"🔑 LOGIN ATTEMPT: email='{normalized_email}', found={True if user else False}, db_is_admin={user.is_admin if user else 'N/A'}")

    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    return UserProfileResponse(
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or "email",
        is_active=user.is_active,
        is_admin=user.is_admin,
        access_token=create_access_token({"sub": user.email, "is_admin": user.is_admin}),
    )


async def dispatch_welcome_email(db: AsyncSession, user_email: str, user_name: str):
    """Helper to query popular package and dispatch welcome email."""
    try:
        plan_result = await db.execute(select(Plan).where(Plan.is_popular == True))
        popular_plan = plan_result.scalars().first()
        if not popular_plan:
            all_plans_result = await db.execute(select(Plan).order_by(Plan.id.asc()))
            popular_plan = all_plans_result.scalars().first()

        if popular_plan:
            await send_welcome_email(
                recipient_email=user_email,
                user_name=user_name,
                plan_name=popular_plan.name,
                plan_price=popular_plan.price,
                plan_devices=popular_plan.devices_count,
                plan_desc=popular_plan.description
            )
        else:
            await send_welcome_email(
                recipient_email=user_email,
                user_name=user_name,
                plan_name="Multicable Ultimate Stream Plan",
                plan_price=9.99,
                plan_devices=3,
                plan_desc="Full access to 1000+ Live Channels, Movies, and Series on any device."
            )
    except Exception as e:
        logger.error(f"Failed to dispatch welcome email to user {user_email}: {e}")


@router.post(
    "/register",
    response_model=UserProfileResponse,
    status_code=status.HTTP_201_CREATED,
    responses={400: {"model": AuthErrorResponse}},
    summary="User Registration Endpoint",
)
async def register(payload: UserRegisterRequest, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    existing_user = result.scalars().first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    new_user = User(
        name=payload.name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        phone=payload.phone.strip() if payload.phone else None,
        provider="email",
        is_active=True,
        is_admin=False,
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    # Dispatch welcome & congratulations email with popular package
    await dispatch_welcome_email(db, new_user.email, new_user.name)

    return UserProfileResponse(
        name=new_user.name,
        email=new_user.email,
        phone=new_user.phone,
        picture=new_user.picture,
        provider="email",
        is_active=new_user.is_active,
        is_admin=new_user.is_admin,
        access_token=create_access_token({"sub": new_user.email, "is_admin": new_user.is_admin}),
    )


@router.post(
    "/social-login",
    response_model=UserProfileResponse,
    summary="Google / Facebook Social Login Endpoint",
)
async def social_login(payload: SocialLoginRequest, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()

    if not user:
        # Save new user from Google/Facebook into PostgreSQL database
        user = User(
            name=payload.name.strip(),
            email=normalized_email,
            hashed_password=hash_password(uuid.uuid4().hex),
            phone=None,
            picture=payload.picture,
            provider=payload.provider,
            is_active=True,
            is_admin=False,
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

        # Dispatch welcome & congratulations email with popular package
        await dispatch_welcome_email(db, user.email, user.name)
    else:
        # Existing user -> sync picture
        if payload.picture and user.picture != payload.picture:
            user.picture = payload.picture
            await db.commit()
            await db.refresh(user)

    return UserProfileResponse(
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or payload.provider,
        is_active=user.is_active,
        is_admin=user.is_admin,
        access_token=create_access_token({"sub": user.email, "is_admin": user.is_admin}),
    )


@router.post(
    "/forgot-password",
    response_model=GenericMessageResponse,
    responses={404: {"model": AuthErrorResponse}},
    summary="Request Password Reset PIN Endpoint",
)
async def forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with this email address.",
        )

    # Generate 6-digit PIN and set 15-minute expiration
    code = f"{random.randint(100000, 999999)}"
    user.reset_code = code
    user.reset_code_expires_at = datetime.now(timezone.utc) + timedelta(minutes=15)

    await db.commit()

    # Dispatch branded HTML email via SMTP service
    await send_reset_password_email(user.email, user.name, code)

    return GenericMessageResponse(
        message=f"Password reset PIN sent successfully to {normalized_email}.",
        reset_code=code,
    )


@router.post(
    "/reset-password",
    response_model=GenericMessageResponse,
    responses={400: {"model": AuthErrorResponse}},
    summary="Reset Password with PIN Endpoint",
)
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()

    if not user or not user.reset_code or user.reset_code != payload.reset_code.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or incorrect password reset verification code.",
        )

    if user.reset_code_expires_at and datetime.now(timezone.utc) > user.reset_code_expires_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password reset verification code has expired. Please request a new one.",
        )

    # Hash new password with bcrypt & update user in PostgreSQL
    user.hashed_password = hash_password(payload.new_password)
    user.reset_code = None
    user.reset_code_expires_at = None

    await db.commit()

    return GenericMessageResponse(
        message="Your password has been reset successfully! You can now log in."
    )


@router.get(
    "/me",
    response_model=UserProfileResponse,
    summary="Get Current Authenticated User Profile",
)
async def get_current_user_profile(
    email: str, db: AsyncSession = Depends(get_db)
):
    normalized_email = email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found.",
        )
    return UserProfileResponse(
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or "email",
        is_active=user.is_active,
        is_admin=user.is_admin,
    )


@router.get(
    "/me/subscription",
    response_model=UserSubscriptionStatusResponse,
    summary="Get User Active Subscription Status & Device Limit (for Web & Mobile Apps)",
)
async def get_user_active_subscription(
    email: Optional[str] = None,
    username: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    Public Endpoint for Web & Android Native/TV Applications.
    Supports looking up subscription by email OR xtream username.
    """
    sub = None
    user = None

    if username:
        q_username = username.strip()
        sub_res = await db.execute(
            select(UserSubscription)
            .where(UserSubscription.xtream_username == q_username)
            .order_by(UserSubscription.id.desc())
        )
        sub = sub_res.scalars().first()
        if sub:
            user_res = await db.execute(select(User).where(User.id == sub.user_id))
            user = user_res.scalars().first()
        else:
            user_res = await db.execute(select(User).where(User.email == q_username.lower()))
            user = user_res.scalars().first()
            if user:
                sub_res = await db.execute(
                    select(UserSubscription)
                    .where(UserSubscription.user_id == user.id)
                    .order_by(UserSubscription.id.desc())
                )
                sub = sub_res.scalars().first()
    elif email:
        normalized_email = email.lower().strip()
        user_res = await db.execute(select(User).where(User.email == normalized_email))
        user = user_res.scalars().first()
        if user:
            sub_res = await db.execute(
                select(UserSubscription)
                .where(UserSubscription.user_id == user.id)
                .order_by(UserSubscription.id.desc())
            )
            sub = sub_res.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found.",
        )

    if not sub:
        return UserSubscriptionStatusResponse(
            user_id=user.id,
            user_email=user.email,
            user_name=user.name or "Customer",
            has_active_subscription=False,
            plan_name="No Active Subscription",
            devices_limit=0,
            duration_months=0,
            status="None",
            days_remaining=0,
            auto_renew=False,
            server_max_connections=0,
        )

    now = datetime.now(timezone.utc)
    started_at_str = None
    expires_at_str = None
    days_rem = 0

    if sub.started_at:
        started_at_str = sub.started_at.isoformat() if hasattr(sub.started_at, "isoformat") else str(sub.started_at)

    if sub.expires_at:
        expires_at_str = sub.expires_at.isoformat() if hasattr(sub.expires_at, "isoformat") else str(sub.expires_at)
        if isinstance(sub.expires_at, datetime):
            e_dt = sub.expires_at
            if e_dt.tzinfo is None:
                e_dt = e_dt.replace(tzinfo=timezone.utc)
            if e_dt < now:
                sub.is_active = False
                sub.status = "Expired"
                await db.commit()
                days_rem = 0
            else:
                days_rem = max(0, (e_dt - now).days)

    devices_count = sub.devices_count if sub.devices_count else 1
    plan_name = sub.plan_name if sub.plan_name else "Standard Plan"

    return UserSubscriptionStatusResponse(
        user_id=user.id,
        user_email=user.email,
        user_name=user.name or "Customer",
        has_active_subscription=sub.is_active and sub.status != "Expired",
        subscription_id=sub.id,
        plan_id=sub.plan_id,
        plan_name=plan_name,
        devices_limit=devices_count,
        duration_months=1,
        status=sub.status if sub.status else ("Active" if sub.is_active else "Expired"),
        start_date=started_at_str,
        end_date=expires_at_str,
        days_remaining=days_rem,
        auto_renew=sub.auto_renew if sub.auto_renew is not None else True,
        xtream_username=sub.xtream_username,
        xtream_password=sub.xtream_password,
        server_url=sub.server_url or "https://apimedia.proyazan.com",
        max_connections=sub.max_connections or devices_count,
        server_max_connections=devices_count,
    )


# --- USER DEVICE SESSION & LIMIT ENFORCEMENT ENDPOINTS ---

@router.post(
    "/me/device-heartbeat",
    response_model=DeviceHeartbeatResponse,
    summary="Ping/Register Active Device & Enforce Max Device Allowance",
)
async def device_heartbeat(
    payload: DeviceHeartbeatRequest, db: AsyncSession = Depends(get_db)
):
    """
    Public Endpoint for Android Native / TV Applications & Web Player.
    Pings or registers a streaming device session. Enforces active plan's max device limit.
    Automatically purges stale devices inactive for > 5 minutes.
    """
    normalized_email = payload.email.lower().strip()
    user_res = await db.execute(select(User).where(User.email == normalized_email))
    user = user_res.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    now = datetime.now(timezone.utc)
    stale_threshold = now - timedelta(hours=24)

    # 1. Clean up stale device sessions for this user (inactive > 24 hours)
    stale_sessions_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.is_active == True,
            UserDeviceSession.last_ping_at < stale_threshold,
        )
    )
    stale_sessions = stale_sessions_res.scalars().all()
    for s in stale_sessions:
        s.is_active = False

    await db.commit()

    # 2. Query user's active plan device limit
    sub_res = await db.execute(
        select(UserSubscription).where(
            UserSubscription.user_id == user.id,
            UserSubscription.is_active == True,
        ).order_by(UserSubscription.id.desc())
    )
    sub = sub_res.scalars().first()
    devices_limit = sub.devices_count if sub and sub.devices_count else 1

    # 3. Check existing active device sessions (and deduplicate duplicate active sessions for same device_name)
    active_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.is_active == True,
        ).order_by(UserDeviceSession.last_ping_at.desc())
    )
    raw_active = list(active_res.scalars().all())
    active_sessions = []
    seen_keys = set()
    dedup_needed = False

    for s in raw_active:
        d_name = (s.device_name or "").strip().lower()
        is_generic = d_name in ("", "streaming device", "android tv device", "living room tv", "android tv")
        key = s.device_id.strip() if is_generic else f"name:{d_name}"
        if key in seen_keys:
            s.is_active = False
            dedup_needed = True
        else:
            seen_keys.add(key)
            active_sessions.append(s)

    if dedup_needed:
        await db.commit()

    q_dev_id = payload.device_id.strip() if payload.device_id else None
    q_dev_name = payload.device_name.strip() if payload.device_name else None

    # Find if current device is already in active sessions (by device_id or device_name)
    existing_dev = None
    if q_dev_id:
        existing_dev = next((s for s in active_sessions if s.device_id == q_dev_id), None)

    if not existing_dev and q_dev_name and q_dev_name.lower() not in ("streaming device", "android tv device", "living room tv", "android tv"):
        existing_dev = next((s for s in active_sessions if (s.device_name or "").strip().lower() == q_dev_name.lower()), None)

    if existing_dev:
        # Existing active device -> update ping timestamp & device details
        existing_dev.last_ping_at = now
        if q_dev_id:
            existing_dev.device_id = q_dev_id
        if q_dev_name:
            existing_dev.device_name = q_dev_name
        await db.commit()
        await db.refresh(existing_dev)

        active_items = [
            UserDeviceItem(
                device_id=s.device_id,
                device_name=s.device_name,
                device_type=s.device_type,
                ip_address=s.ip_address,
                last_ping_at=s.last_ping_at.isoformat() if s.last_ping_at else "",
                is_active=s.is_active,
            )
            for s in active_sessions
        ]

        return DeviceHeartbeatResponse(
            allowed=True,
            message="Device session verified & active.",
            active_devices_count=len(active_sessions),
            devices_limit=devices_limit,
            active_devices=active_items,
        )

    # New device attempting to register
    if len(active_sessions) >= devices_limit:
        # Max limit reached! Reject connection.
        active_items = [
            UserDeviceItem(
                device_id=s.device_id,
                device_name=s.device_name,
                device_type=s.device_type,
                ip_address=s.ip_address,
                last_ping_at=s.last_ping_at.isoformat() if s.last_ping_at else "",
                is_active=s.is_active,
            )
            for s in active_sessions
        ]
        return DeviceHeartbeatResponse(
            allowed=False,
            message=f"Maximum device streaming limit reached ({len(active_sessions)}/{devices_limit} active devices). Please disconnect another device to stream.",
            active_devices_count=len(active_sessions),
            devices_limit=devices_limit,
            active_devices=active_items,
        )

    # Register new device session within allowed limit
    new_session = UserDeviceSession(
        user_id=user.id,
        user_email=user.email,
        device_id=payload.device_id.strip(),
        device_name=payload.device_name.strip() if payload.device_name else "Streaming Device",
        device_type=payload.device_type.strip() if payload.device_type else "Android TV",
        is_active=True,
        last_ping_at=now,
        created_at=now,
    )
    db.add(new_session)
    await db.commit()
    await db.refresh(new_session)

    # Re-query active list
    all_active_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.is_active == True,
        )
    )
    all_active = all_active_res.scalars().all()

    active_items = [
        UserDeviceItem(
            device_id=s.device_id,
            device_name=s.device_name,
            device_type=s.device_type,
            ip_address=s.ip_address,
            last_ping_at=s.last_ping_at.isoformat() if s.last_ping_at else "",
            is_active=s.is_active,
        )
        for s in all_active
    ]

    return DeviceHeartbeatResponse(
        allowed=True,
        message="New device registered successfully.",
        active_devices_count=len(all_active),
        devices_limit=devices_limit,
        active_devices=active_items,
    )


@router.get(
    "/me/active-devices",
    response_model=List[UserDeviceItem],
    summary="Get List of User Active Streaming Devices",
)
async def get_user_active_devices(email: str, db: AsyncSession = Depends(get_db)):
    normalized_email = email.lower().strip()
    user_res = await db.execute(select(User).where(User.email == normalized_email))
    user = user_res.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    # Get user subscription devices limit
    sub_res = await db.execute(
        select(UserSubscription).where(
            UserSubscription.user_id == user.id,
            UserSubscription.is_active == True,
        ).order_by(UserSubscription.id.desc())
    )
    sub = sub_res.scalars().first()
    devices_limit = sub.max_connections if sub and sub.max_connections else (sub.devices_count if sub and sub.devices_count else 1)

    all_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
        ).order_by(UserDeviceSession.last_ping_at.desc())
    )
    all_sessions = list(all_res.scalars().all())

    # Deduplicate sessions per physical device & strictly auto-cap active sessions to devices_limit
    unique_sessions = []
    seen_keys = set()
    dedup_needed = False
    active_count = 0

    for s in all_sessions:
        d_name = (s.device_name or "").strip().lower()
        is_generic = d_name in ("", "streaming device", "android tv device", "living room tv", "android tv")
        key = s.device_id.strip() if is_generic else f"name:{d_name}"
        if key in seen_keys:
            if s.is_active:
                s.is_active = False
                dedup_needed = True
        else:
            seen_keys.add(key)
            if s.is_active:
                active_count += 1
                if active_count > devices_limit:
                    s.is_active = False
                    dedup_needed = True
            unique_sessions.append(s)

    if dedup_needed:
        await db.commit()

    return [
        UserDeviceItem(
            device_id=s.device_id,
            device_name=s.device_name,
            device_type=s.device_type,
            ip_address=s.ip_address,
            last_ping_at=s.last_ping_at.isoformat() if s.last_ping_at else "",
            is_active=s.is_active,
        )
        for s in unique_sessions
    ]


@router.post(
    "/me/reconnect-device",
    summary="Reconnect an Inactive User Device Session",
)
async def reconnect_user_device(
    email: str, device_id: str, db: AsyncSession = Depends(get_db)
):
    normalized_email = email.lower().strip()
    user_res = await db.execute(select(User).where(User.email == normalized_email))
    user = user_res.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    sub_res = await db.execute(
        select(UserSubscription).where(
            UserSubscription.user_id == user.id,
            UserSubscription.is_active == True,
        ).order_by(UserSubscription.id.desc())
    )
    sub = sub_res.scalars().first()
    devices_limit = sub.max_connections if sub and sub.max_connections else (sub.devices_count if sub and sub.devices_count else 1)

    active_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.is_active == True,
        )
    )
    active_sessions = list(active_res.scalars().all())

    target_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.device_id == device_id.strip(),
        )
    )
    session = target_res.scalars().first()

    if not session:
        raise HTTPException(status_code=404, detail="Device session not found.")

    if session.is_active:
        return {"success": True, "message": f"Device '{session.device_name}' is already connected."}

    if len(active_sessions) >= devices_limit:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot connect device: Maximum connection limit reached ({len(active_sessions)}/{devices_limit} active). Please disconnect another device first."
        )

    now = datetime.now(timezone.utc)
    session.is_active = True
    session.last_ping_at = now
    await db.commit()

    return {"success": True, "message": f"Device '{session.device_name}' reconnected successfully."}


@router.delete(
    "/me/active-devices",
    summary="Disconnect an Active User Device Session",
)
async def disconnect_user_device(
    email: str, device_id: str, db: AsyncSession = Depends(get_db)
):
    normalized_email = email.lower().strip()
    user_res = await db.execute(select(User).where(User.email == normalized_email))
    user = user_res.scalars().first()

    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == user.id,
            UserDeviceSession.device_id == device_id.strip(),
            UserDeviceSession.is_active == True,
        )
    )
    session = res.scalars().first()

    if session:
        session.is_active = False
        await db.commit()
        return {"success": True, "message": f"Device '{session.device_name}' disconnected."}

    return {"success": True, "message": "Device session was already inactive."}
