import logging
from typing import List, Any, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import create_stream_token, verify_stream_token
from app.models import UserSubscription, IptvCategory, IptvChannel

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

    # 2. Check action parameter for Xtream API calls
    action_lower = (action or "").strip().lower()

    # Default login response when no action is specified
    user_info = {
        "username": sub.xtream_username,
        "password": sub.xtream_password,
        "message": "Welcome to Proyazan Media",
        "auth": 1,
        "status": "Active",
        "exp_date": str(int(sub.expires_at.timestamp())) if sub.expires_at else "1893456000",
        "is_trial": "0",
        "active_cons": "1",
        "created_at": str(int(sub.started_at.timestamp())) if sub.started_at else "1700000000",
        "max_connections": str(sub.max_connections or 1),
        "allowed_output_formats": ["m3u8", "ts", "rtmp", "mp4"],
        "token": create_stream_token(sub.xtream_username),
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
    authenticated = False
    if token:
        payload = verify_stream_token(token)
        if payload and payload.get("sub"):
            authenticated = True
    
    if not authenticated:
        sub_res = await db.execute(
            select(UserSubscription)
            .where(
                UserSubscription.xtream_username == username.strip(),
                UserSubscription.xtream_password == password.strip(),
            )
        )
        sub = sub_res.scalars().first()
        if not sub:
            raise HTTPException(status_code=403, detail="Invalid credentials or account not found.")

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
