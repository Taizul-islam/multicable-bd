import logging
from typing import List, Any, Optional
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import create_stream_token, verify_stream_token
from app.models import UserSubscription, IptvCategory, IptvChannel, UserDeviceSession

logger = logging.getLogger("uvicorn")
router = APIRouter()


@router.get("/player_api.php", summary="Native Xtream Codes API Provider")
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

    # 1. Validate subscription credentials against PostgreSQL (Allow connect if user exists)
    sub_res = await db.execute(
        select(UserSubscription)
        .where(
            UserSubscription.xtream_username == username.strip(),
            UserSubscription.xtream_password == password.strip(),
        )
    )
    sub = sub_res.scalars().first()

    if not sub:
        return {
            "user_info": {
                "auth": 0,
                "status": "Expired",
                "message": "Invalid credentials or account not found.",
            },
            "server_info": {
                "url": "apimedia.proyazan.com",
                "port": "80",
                "https_port": "443",
                "server_protocol": "https",
                "rtmp_port": "1935",
                "timezone": "UTC",
            },
        }

    now = datetime.now(timezone.utc)
    max_allowed = sub.max_connections or sub.devices_count or 1

    # Resolve device ID and device name
    q_device_id = device_id.strip() if device_id else None
    q_device_name = device_name.strip() if device_name else None

    # Query ALL device sessions for this user from database (ordered by latest active)
    all_devs_res = await db.execute(
        select(UserDeviceSession).where(
            UserDeviceSession.user_id == sub.user_id,
        ).order_by(UserDeviceSession.last_ping_at.desc())
    )
    all_user_devs = list(all_devs_res.scalars().all())

    # Find matching existing device session (strictly by device_id or device_name)
    existing_dev = None
    if q_device_id:
        existing_dev = next((s for s in all_user_devs if s.device_id == q_device_id), None)
    if not existing_dev and q_device_name:
        existing_dev = next((s for s in all_user_devs if (s.device_name or "").strip().lower() == q_device_name.lower()), None)

    # Count currently active devices EXCLUDING this requesting device
    active_other_devs = [
        s for s in all_user_devs
        if s.is_active and s.id != (existing_dev.id if existing_dev else None)
    ]
    active_other_count = len(active_other_devs)

    action_lower = (action or "").strip().lower()

    if existing_dev:
        # If device was explicitly disconnected from web portal dashboard (is_active == False):
        # Reject passive background startup login so app redirects to PlaylistActivity.
        if not existing_dev.is_active and action_lower not in ("connect", "login"):
            logger.warning(f"⛔ PASSIVE LOGIN REJECTED: Device {existing_dev.device_name} is INACTIVE for user {sub.xtream_username}")
            return {
                "user_info": {
                    "auth": 0,
                    "status": "Disabled",
                    "message": "Device session disconnected from web portal dashboard. Please connect device to stream.",
                },
                "server_info": {},
            }

        # Check device limit when attempting to activate an INACTIVE device
        if not existing_dev.is_active and active_other_count >= max_allowed:
            logger.warning(f"⛔ DEVICE LIMIT EXCEEDED for {sub.xtream_username}: {active_other_count}/{max_allowed} active devices")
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

        # Check device limit before creating new active device session
        if active_other_count >= max_allowed:
            logger.warning(f"⛔ DEVICE LIMIT EXCEEDED for NEW device {new_dev_name}: {active_other_count}/{max_allowed} active devices")
            # Save new device as INACTIVE in database so it appears on Web Dashboard
            new_dev = UserDeviceSession(
                user_id=sub.user_id,
                user_email=sub.user_email,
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
            user_id=sub.user_id,
            user_email=sub.user_email,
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

    # 2. Check action parameter for Xtream API calls
    action_lower = (action or "").strip().lower()

    welcome_msg = "Playlist already connected on this device" if already_connected else "Welcome to Proyazan Media"

    # Default login response when no action is specified
    user_info = {
        "username": sub.xtream_username,
        "password": sub.xtream_password,
        "message": welcome_msg,
        "auth": 1,
        "status": "Active",
        "exp_date": str(int(sub.expires_at.timestamp())) if sub.expires_at else "1893456000",
        "is_trial": "0",
        "active_cons": str(active_count),
        "created_at": str(int(sub.started_at.timestamp())) if sub.started_at else "1700000000",
        "max_connections": str(max_allowed),
        "allowed_output_formats": ["m3u8", "ts", "rtmp", "mp4"],
        "token": create_stream_token(sub.xtream_username, device_id=q_device_id),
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

    if not action_lower:
        return {"user_info": user_info, "server_info": server_info}

    # Action: disconnect / logout
    if action_lower in ("disconnect", "logout"):
        if q_device_id:
            dev_res = await db.execute(
                select(UserDeviceSession).where(
                    UserDeviceSession.user_id == sub.user_id,
                    UserDeviceSession.device_id == q_device_id,
                    UserDeviceSession.is_active == True,
                )
            )
            sessions_to_close = dev_res.scalars().all()
            for s in sessions_to_close:
                s.is_active = False
            if sessions_to_close:
                await db.commit()
                logger.info(f"🔌 Disconnected device session {q_device_id} for user {sub.xtream_username}")

        return {
            "user_info": {
                "auth": 1,
                "status": "Active",
                "message": "Device session disconnected successfully",
            },
            "server_info": server_info,
        }

    # Action: get_live_categories
    if action_lower == "get_live_categories":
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

    # Action: get_live_streams
    if action_lower == "get_live_streams":
        chan_res = await db.execute(
            select(IptvChannel)
            .where(IptvChannel.is_active == True)
            .order_by(IptvChannel.id.asc())
        )
        channels = chan_res.scalars().all()
        streams = []
        for idx, ch in enumerate(channels):
            streams.append({
                "num": idx + 1,
                "name": ch.name,
                "stream_type": "live",
                "stream_id": ch.id,
                "stream_icon": ch.logo_url or "",
                "epg_channel_id": ch.slug,
                "added": "1700000000",
                "category_id": "1",
                "custom_sid": "",
                "tv_archive": 0,
                "source_url": "",
                "direct_source": "",
                "tv_archive_duration": 0,
            })
        return streams

    # Action: get_carousel_slides
    if action_lower in ("get_carousel_slides", "get_slides", "get_tv_slides"):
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

    # Action: get_vod_categories
    if action_lower == "get_vod_categories":
        return [{"category_id": "1", "category_name": "Movies", "parent_id": 0}]

    # Action: get_vod_streams
    if action_lower == "get_vod_streams":
        return []

    # Action: get_series_categories
    if action_lower == "get_series_categories":
        return [{"category_id": "1", "category_name": "Series", "parent_id": 0}]

    # Action: get_series
    if action_lower == "get_series":
        return []

    # Action: get_short_epg
    if action_lower == "get_short_epg":
        return {"epg_listings": []}

    return {"user_info": user_info, "server_info": server_info}


async def _handle_stream_redirect(
    username: str,
    password: str,
    stream_path: str,
    db: AsyncSession,
    token: Optional[str] = None
):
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

    sub_res = await db.execute(
        select(UserSubscription).where(
            UserSubscription.xtream_username == sub_username
        )
    )
    sub = sub_res.scalars().first()

    now = datetime.now(timezone.utc)
    if not sub or not sub.is_active or (sub.expires_at and sub.expires_at < now):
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


@router.get("/live/{username}/{password}/{stream_path:path}", summary="Native Xtream Live Stream Playback Proxy")
async def live_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)


@router.get("/movie/{username}/{password}/{stream_path:path}", summary="Native Xtream VOD Movie Playback Proxy")
async def movie_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)


@router.get("/series/{username}/{password}/{stream_path:path}", summary="Native Xtream Series Playback Proxy")
async def series_stream_playback(
    username: str,
    password: str,
    stream_path: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await _handle_stream_redirect(username, password, stream_path, db, token=token)
