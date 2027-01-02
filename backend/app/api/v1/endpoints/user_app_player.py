import logging
from typing import List, Any, Optional
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import create_stream_token, verify_stream_token
from app.models import User, UserSubscription, IptvCategory, IptvChannel, UserDeviceSession, TvAppSlide

logger = logging.getLogger("uvicorn")
router = APIRouter()


@router.get("/player_api.php", summary="User App Player & Xtream Codes API Provider")
async def player_api(
    username: Optional[str] = Query(None),
    password: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    stream_id: Optional[int] = Query(None),
    vod_id: Optional[int] = Query(None),
    series_id: Optional[int] = Query(None),
    device_id: Optional[str] = Query(None),
    device_name: Optional[str] = Query(None),
    request: Request = None,
    db: AsyncSession = Depends(get_db),
):
    if not username or not password:
        return {
            "user_info": {
                "auth": 0,
                "status": "Disabled",
                "message": "Username and password required.",
            },
            "server_info": {},
        }

    action_lower = (action or "").strip().lower()

    # 1. Data Actions Dispatcher
    if action_lower == "get_live_categories":
        return await _get_live_categories(db)

    if action_lower == "get_live_streams":
        return await _get_live_streams(db)

    if action_lower in ("get_carousel_slides", "get_slides", "get_tv_slides"):
        return await _get_carousel_slides(db)

    if action_lower == "get_vod_categories":
        return [{"category_id": "1", "category_name": "Movies", "parent_id": 0}]

    if action_lower == "get_vod_streams":
        return []

    if action_lower == "get_series_categories":
        return [{"category_id": "1", "category_name": "Series", "parent_id": 0}]

    if action_lower == "get_series":
        return []

    if action_lower == "get_short_epg":
        return {"epg_listings": []}

    # Check Device Connection Status
    if action_lower in ("is_connected", "check_connection"):
        return await _check_device_connection(username, device_id, device_name, db)

    # 2. Disconnect Action Handler
    if action_lower in ("disconnect", "logout"):
        return await _handle_device_disconnect(username, device_id, db)

    # 3. Connect / Login / Session Check Handler
    return await _handle_device_connect(username, password, action_lower, device_id, device_name, db)


# --- HELPER FUNCTIONS ---

async def _get_live_categories(db: AsyncSession):
    cat_res = await db.execute(select(IptvCategory).order_by(IptvCategory.id.asc()))
    categories = cat_res.scalars().all()
    return [
        {
            "category_id": str(cat.id),
            "category_name": cat.name,
            "parent_id": 0,
        }
        for cat in categories
    ]


async def _get_live_streams(db: AsyncSession):
    cat_res = await db.execute(select(IptvCategory))
    categories = cat_res.scalars().all()
    cat_map = {cat.name.lower(): str(cat.id) for cat in categories}

    chan_res = await db.execute(
        select(IptvChannel)
        .where(IptvChannel.is_active == True)
        .order_by(IptvChannel.id.asc())
    )
    channels = chan_res.scalars().all()
    streams = []
    for idx, ch in enumerate(channels):
        ch_cat_name = (ch.category or "").strip().lower()
        matched_cat_id = cat_map.get(ch_cat_name, "1")
        streams.append({
            "num": idx + 1,
            "name": ch.name,
            "stream_type": "live",
            "stream_id": ch.id,
            "stream_icon": ch.logo_url or "",
            "epg_channel_id": ch.slug,
            "added": "1700000000",
            "category_id": matched_cat_id,
            "custom_sid": "",
            "tv_archive": 0,
            "source_url": "",
            "direct_source": "",
            "tv_archive_duration": 0,
        })
    return streams


async def _get_carousel_slides(db: AsyncSession):
    slide_res = await db.execute(
        select(TvAppSlide)
        .where(TvAppSlide.is_active == True)
        .order_by(TvAppSlide.order_num.asc(), TvAppSlide.id.asc())
    )
    slides = slide_res.scalars().all()
    return [
        {
            "id": s.id,
            "title": s.title,
            "image_url": s.image_url,
            "target_type": s.target_type,
            "target_value": s.target_value,
        }
        for s in slides
    ]


async def _handle_device_disconnect(username: str, device_id: Optional[str], db: AsyncSession):
    q_device_id = device_id.strip() if device_id else None
    if q_device_id:
        dev_res = await db.execute(
            select(UserDeviceSession).where(
                UserDeviceSession.device_id == q_device_id,
                UserDeviceSession.is_active == True,
            )
        )
        sessions_to_close = dev_res.scalars().all()
        for s in sessions_to_close:
            s.is_active = False
        if sessions_to_close:
            await db.commit()
            logger.info(f"🔌 Disconnected device session {q_device_id}")

    return {
        "user_info": {
            "auth": 1,
            "status": "Active",
            "message": "Device session disconnected successfully",
        },
        "server_info": {
            "url": "apimedia.proyazan.com",
            "port": "80",
            "https_port": "443",
            "server_protocol": "https",
            "rtmp_port": "1935",
            "timezone": "UTC",
            "server_url": "https://apimedia.proyazan.com",
        },
    }


async def _handle_device_connect(
    username: str,
    password: str,
    action_lower: str,
    device_id: Optional[str],
    device_name: Optional[str],
    db: AsyncSession
):
    now = datetime.now(timezone.utc)
    sub_res = await db.execute(
        select(UserSubscription)
        .where(
            UserSubscription.xtream_username == username.strip(),
        )
    )
    sub = sub_res.scalars().first()

    if not sub:
        return {
            "user_info": {
                "auth": 0,
                "status": "Disabled",
                "message": "Invalid credentials or account not found.",
            },
            "server_info": {},
        }

    # Check User account active/suspended status
    user_res = await db.execute(select(User).where(User.id == sub.user_id))
    user_acct = user_res.scalars().first()

    if not user_acct or not user_acct.is_active:
        logger.warning(f"⛔ USER ACCOUNT SUSPENDED: User {sub.user_email} (ID: {sub.user_id})")
        return {
            "user_info": {
                "auth": 0,
                "status": "Banned",
                "message": "Your user account has been suspended or disabled by admin. Please contact support.",
            },
            "server_info": {},
        }

    sub_user_id = sub.user_id
    sub_email = sub.user_email
    sub_username = sub.xtream_username
    sub_password = sub.xtream_password
    max_allowed = sub.max_connections or sub.devices_count or 1

    q_device_id = device_id.strip() if device_id else None
    q_device_name = device_name.strip() if device_name else None

    all_devs_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == sub_user_id,
        ).order_by(UserDeviceSession.last_ping_at.desc())
    )
    all_user_devs = list(all_devs_res.scalars().all())

    existing_dev = None
    if q_device_id:
        existing_dev = next((s for s in all_user_devs if s.device_id == q_device_id), None)
    if not existing_dev and q_device_name:
        existing_dev = next((s for s in all_user_devs if (s.device_name or "").strip().lower() == q_device_name.lower()), None)

    active_other_devs = [
        s for s in all_user_devs
        if s.is_active and s.id != (existing_dev.id if existing_dev else None)
    ]
    active_other_count = len(active_other_devs)

    if existing_dev:
        if not existing_dev.is_active and action_lower not in ("connect", "login"):
            logger.warning(f"⛔ PASSIVE LOGIN REJECTED: Device {existing_dev.device_name} is INACTIVE for user {sub_username}")
            return {
                "user_info": {
                    "auth": 0,
                    "status": "Disabled",
                    "message": "Device session disconnected from web portal dashboard. Please connect device to stream.",
                },
                "server_info": {},
            }

        if not existing_dev.is_active and active_other_count >= max_allowed:
            logger.warning(f"⛔ DEVICE LIMIT EXCEEDED for {sub_username}: {active_other_count}/{max_allowed} active devices")
            return {
                "user_info": {
                    "auth": 0,
                    "status": "Disabled",
                    "message": f"Maximum active device limit reached ({active_other_count}/{max_allowed} devices). Please disconnect another device first.",
                },
                "server_info": {},
            }

        already_connected = existing_dev.is_active
        existing_dev.is_active = True
        existing_dev.last_ping_at = now
        if q_device_id and not q_device_id.startswith("ip_"):
            existing_dev.device_id = q_device_id
        if q_device_name and q_device_name.lower() not in ("android tv device", "streaming device"):
            existing_dev.device_name = q_device_name
        await db.commit()
        active_count = active_other_count + 1
    else:
        new_dev_name = q_device_name if (q_device_name and q_device_name.lower() not in ("android tv device", "streaming device")) else "Streaming Device"
        new_dev_id = q_device_id if (q_device_id and not q_device_id.startswith("ip_")) else "dev_primary"

        if active_other_count >= max_allowed:
            logger.warning(f"⛔ DEVICE LIMIT EXCEEDED for NEW device {new_dev_name}: {active_other_count}/{max_allowed} active devices")
            new_dev = UserDeviceSession(
                user_id=sub_user_id,
                user_email=sub_email,
                device_id=new_dev_id,
                device_name=new_dev_name,
                device_type="Android TV",
                is_active=False,
                last_ping_at=now,
                created_at=now,
            )
            db.add(new_dev)
            await db.commit()
            return {
                "user_info": {
                    "auth": 0,
                    "status": "Disabled",
                    "message": f"Maximum active device limit reached ({active_other_count}/{max_allowed} devices). Please disconnect another device first.",
                },
                "server_info": {},
            }

        already_connected = False
        new_dev = UserDeviceSession(
            user_id=sub_user_id,
            user_email=sub_email,
            device_id=new_dev_id,
            device_name=new_dev_name,
            device_type="Android TV",
            is_active=True,
            last_ping_at=now,
            created_at=now,
        )
        db.add(new_dev)
        await db.commit()
        active_count = active_other_count + 1

    active_count = max(1, active_count)
    welcome_msg = "Welcome to Proyazan Media"

    is_admin_user = user_acct.is_admin if user_acct else False

    if is_admin_user:
        days_rem = 3650
        exp_timestamp = "1893456000"
    else:
        try:
            if sub and sub.expires_at:
                exp_dt = sub.expires_at
                if exp_dt.tzinfo is None:
                    exp_dt = exp_dt.replace(tzinfo=timezone.utc)
                days_rem = max(0, (exp_dt - now).days)
                exp_timestamp = str(int(exp_dt.timestamp()))
            else:
                days_rem = 365
                exp_timestamp = "1893456000"
        except Exception:
            days_rem = 365
            exp_timestamp = "1893456000"

    try:
        if sub and sub.started_at:
            start_dt = sub.started_at
            if start_dt.tzinfo is None:
                start_dt = start_dt.replace(tzinfo=timezone.utc)
            start_timestamp = str(int(start_dt.timestamp()))
        else:
            start_timestamp = "1700000000"
    except Exception:
        start_timestamp = "1700000000"

    user_info = {
        "username": sub_username,
        "password": sub_password,
        "message": welcome_msg,
        "auth": 1,
        "status": "Active",
        "subscription_status": "Active",
        "connection_status": "Connected",
        "days_remaining": days_rem,
        "exp_date": exp_timestamp,
        "is_trial": "0",
        "active_cons": str(active_count),
        "created_at": start_timestamp,
        "max_connections": str(max_allowed),
        "allowed_output_formats": ["m3u8", "ts", "rtmp", "mp4"],
        "token": create_stream_token(sub_username, device_id=q_device_id),
    }

    server_info = {
        "url": "apimedia.proyazan.com",
        "port": "80",
        "https_port": "443",
        "server_protocol": "https",
        "rtmp_port": "1935",
        "timezone": "UTC",
        "server_url": "https://apimedia.proyazan.com",
    }

    return {"user_info": user_info, "server_info": server_info}


async def _check_device_connection(
    username: str,
    device_id: Optional[str],
    device_name: Optional[str],
    db: AsyncSession
):
    # Check if subscription exists
    sub_res = await db.execute(
        select(UserSubscription).where(UserSubscription.xtream_username == username.strip())
    )
    sub = sub_res.scalars().first()

    if not sub:
        return {
            "user_info": {
                "auth": 0,
                "status": "Disabled",
                "is_connected": False,
                "message": "Account deleted or not found.",
            },
            "server_info": {},
        }


    q_device_id = device_id.strip() if device_id else None
    q_device_name = device_name.strip() if device_name else None

    # Directly check is_active for this device in user_device_sessions
    existing_dev = None
    if q_device_id:
        dev_res = await db.execute(
            select(UserDeviceSession).where(
                UserDeviceSession.user_id == sub.user_id,
                UserDeviceSession.device_id == q_device_id
            )
        )
        existing_dev = dev_res.scalars().first()

    if not existing_dev and q_device_name:
        dev_res = await db.execute(
            select(UserDeviceSession).where(
                UserDeviceSession.user_id == sub.user_id,
                UserDeviceSession.device_name == q_device_name
            )
        )
        existing_dev = dev_res.scalars().first()

    is_active = existing_dev.is_active if existing_dev else False

    if is_active:
        return {
            "user_info": {
                "auth": 1,
                "status": "Active",
                "subscription_status": "Active",
                "connection_status": "Connected",
                "is_connected": True,
                "message": "Device is connected and active.",
            },
            "server_info": {
                "url": "apimedia.proyazan.com",
                "port": "80",
                "https_port": "443",
                "server_protocol": "https",
                "rtmp_port": "1935",
                "timezone": "UTC",
                "server_url": "https://apimedia.proyazan.com",
            },
        }

    return {
        "user_info": {
            "auth": 0,
            "status": "Disabled",
            "subscription_status": "Active",
            "connection_status": "Disconnected",
            "is_connected": False,
            "message": "Device session disconnected from web portal dashboard.",
        },
        "server_info": {},
    }


async def _handle_stream_redirect(
    username: str,
    password: str,
    stream_path: str,
    db: AsyncSession,
    token: Optional[str] = None
):
    # Check 1: Token Verification
    if not token:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Stream playback token required. Please log in to connect."
        )

    payload = verify_stream_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid or expired stream playback token."
        )

    sub_username = payload.get("sub")
    dev_id = payload.get("dev")

    # Check 2: Subscription Record Lookup
    sub_res = await db.execute(
        select(UserSubscription).where(
            UserSubscription.xtream_username == sub_username
        )
    )
    sub = sub_res.scalars().first()

    if not sub:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Subscription record deleted or not found. Please connect a valid account."
        )

    # Check 3: User Account Existence & Suspension Check
    user_res = await db.execute(select(User).where(User.id == sub.user_id))
    user_acct = user_res.scalars().first()

    if not user_acct:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account deleted or not found."
        )

    if not user_acct.is_active:
        logger.warning(f"⛔ STREAM BLOCKED (SUSPENDED): User {user_acct.email} (ID: {user_acct.id})")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your user account has been suspended by an administrator."
        )

    # Check 4: Subscription Active Status & Expiration Check (Exempt for Admin accounts)
    now = datetime.now(timezone.utc)
    is_admin_user = user_acct.is_admin

    if not is_admin_user:
        if not sub.is_active or (sub.expires_at and sub.expires_at < now):
            logger.warning(f"⛔ STREAM BLOCKED (EXPIRED): User {sub_username} status={sub.status}, exp={sub.expires_at}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Subscription expired or inactive. Please renew your plan to stream."
            )

    # Check that device session is active in database
    if dev_id:
        target_dev_res = await db.execute(
            select(UserDeviceSession).where(
                UserDeviceSession.user_id == sub.user_id,
                UserDeviceSession.device_id == dev_id,
                UserDeviceSession.is_active == True,
            )
        )
        target_dev = target_dev_res.scalars().first()
        if not target_dev:
            logger.warning(f"⛔ STREAM BLOCKED: Device {dev_id} is INACTIVE for user {sub.xtream_username}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Device session disconnected from web portal. Please reconnect to stream."
            )
    else:
        active_dev_res = await db.execute(
            select(UserDeviceSession).where(
                UserDeviceSession.user_id == sub.user_id,
                UserDeviceSession.is_active == True,
            )
        )
        active_dev = active_dev_res.scalars().first()
        if not active_dev:
            logger.warning(f"⛔ STREAM BLOCKED: No active device session for user {sub.xtream_username}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Device session disconnected. Please connect device to stream."
            )

    clean_path = stream_path.split("?")[0].split(".")[0]
    channel = None
    if clean_path.isdigit():
        channel_id = int(clean_path)
        chan_res = await db.execute(select(IptvChannel).where(IptvChannel.id == channel_id))
        channel = chan_res.scalars().first()
    else:
        chan_res = await db.execute(select(IptvChannel).where(IptvChannel.slug == clean_path))
        channel = chan_res.scalars().first()

    if not channel or not channel.source_url:
        raise HTTPException(status_code=404, detail="Channel or stream source URL not found.")

    return RedirectResponse(url=channel.source_url, status_code=302)


@router.get("/live/{username}/{password}/{stream_path:path}", summary="User App Live Stream Playback Proxy")
async def live_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)


@router.get("/movie/{username}/{password}/{stream_path:path}", summary="User App VOD Movie Playback Proxy")
async def movie_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)


@router.get("/series/{username}/{password}/{stream_path:path}", summary="User App Series Playback Proxy")
async def series_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)
