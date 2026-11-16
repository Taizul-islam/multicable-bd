import json
import logging
import urllib.request
import urllib.parse
import asyncio
import ssl
from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.admin_models import XtreamSetting, TvAppSlide
from app.api.v1.endpoints.admin import INITIAL_XTREAM_SETTINGS, INITIAL_TV_APP_SLIDES, TvAppSlideItem

logger = logging.getLogger("uvicorn")
router = APIRouter()


async def get_active_xtream_credentials(db: AsyncSession):
    """
    Retrieves server_url, username, password from DB settings.
    Conditional rule: If production/real username exists and is non-empty,
    use real credentials; otherwise fall back to test line credentials.
    """
    server_url = ""
    username = ""
    password = ""

    try:
        result = await db.execute(select(XtreamSetting).order_by(XtreamSetting.id.desc()))
        setting = result.scalars().first()

        if setting and setting.server_url and setting.server_url.strip():
            server_url = setting.server_url.strip()
            if setting.real_username and setting.real_username.strip():
                username = setting.real_username.strip()
                password = setting.real_password.strip() if setting.real_password else ""
            else:
                username = setting.test_username.strip() if setting.test_username else ""
                password = setting.test_password.strip() if setting.test_password else ""
    except Exception as e:
        logger.warning(f"Failed to query XtreamSetting from DB ({e}), checking initial fallback state.")

    # Fallback if DB row not present or empty
    if not server_url and INITIAL_XTREAM_SETTINGS:
        server_url = INITIAL_XTREAM_SETTINGS.server_url.strip() if INITIAL_XTREAM_SETTINGS.server_url else ""
        if INITIAL_XTREAM_SETTINGS.real_username and INITIAL_XTREAM_SETTINGS.real_username.strip():
            username = INITIAL_XTREAM_SETTINGS.real_username.strip()
            password = INITIAL_XTREAM_SETTINGS.real_password.strip() if INITIAL_XTREAM_SETTINGS.real_password else ""
        else:
            username = INITIAL_XTREAM_SETTINGS.test_username.strip() if INITIAL_XTREAM_SETTINGS.test_username else ""
            password = INITIAL_XTREAM_SETTINGS.test_password.strip() if INITIAL_XTREAM_SETTINGS.test_password else ""

    # Ensure URL formatting
    if server_url and not server_url.startswith("http://") and not server_url.startswith("https://"):
        server_url = f"http://{server_url}"
    if server_url and server_url.endswith("/"):
        server_url = server_url[:-1]

    return server_url, username, password


import gzip

def _sync_fetch_json(url: str) -> Any:
    """Synchronous urllib fetcher wrapped in asyncio.to_thread for non-blocking execution."""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept-Encoding": "gzip, deflate",
            "Accept": "application/json, text/plain, */*",
        }
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        if response.status == 200:
            raw_data = response.read()
            if response.headers.get("Content-Encoding") == "gzip":
                raw_data = gzip.decompress(raw_data)
            content = raw_data.decode("utf-8", errors="ignore")
            return json.loads(content)
    return []


@router.get(
    "/categories",
    response_model=List[Any],
    summary="Get Live Channels Categories from Xtream IPTV Server",
)
async def get_live_categories(db: AsyncSession = Depends(get_db)):
    server_url, username, password = await get_active_xtream_credentials(db)

    if not server_url or not username:
        logger.info("Xtream server settings or username unconfigured. Returning empty categories.")
        return []

    target_url = f"{server_url}/player_api.php?username={urllib.parse.quote(username)}&password={urllib.parse.quote(password)}&action=get_live_categories"

    try:
        categories = await asyncio.to_thread(_sync_fetch_json, target_url)
        if isinstance(categories, list):
            return categories
        return []
    except Exception as e:
        logger.error(f"Error fetching live categories from Xtream server ({target_url}): {e}")
        return []


@router.get(
    "/streams",
    response_model=List[Any],
    summary="Get Live Streams / Channels from Xtream IPTV Server",
)
async def get_live_streams(db: AsyncSession = Depends(get_db)):
    server_url, username, password = await get_active_xtream_credentials(db)

    if not server_url or not username:
        logger.info("Xtream server settings or username unconfigured. Returning empty streams.")
        return []

    target_url = f"{server_url}/player_api.php?username={urllib.parse.quote(username)}&password={urllib.parse.quote(password)}&action=get_live_streams"

    try:
        streams = await asyncio.to_thread(_sync_fetch_json, target_url)
        if isinstance(streams, list):
            return streams
        return []
    except Exception as e:
        logger.error(f"Error fetching live streams from Xtream server ({target_url}): {e}")
        return []


@router.get(
    "/tv-slides",
    response_model=List[TvAppSlideItem],
    summary="Public API: Get Active Android TV App Carousel Banners List",
)
@router.get(
    "/slides",
    response_model=List[TvAppSlideItem],
    summary="Public API: Get Active Application Slides List",
)
async def get_public_tv_app_slides(db: AsyncSession = Depends(get_db)):
    """
    Public Endpoint for Android Mobile & Android TV Applications.
    Returns list of active, published carousel banner slides sorted by display order (order_num).
    """
    try:
        result = await db.execute(
            select(TvAppSlide)
            .where(TvAppSlide.is_active == True)
            .order_by(TvAppSlide.order_num.asc(), TvAppSlide.id.desc())
        )
        slides = result.scalars().all()
        if slides:
            return [
                TvAppSlideItem(
                    id=s.id,
                    title=s.title,
                    image_url=s.image_url,
                    target_type=s.target_type,
                    target_value=s.target_value,
                    order_num=s.order_num,
                    is_active=s.is_active,
                    created_at=s.created_at.isoformat() if s.created_at else "",
                )
                for s in slides
            ]
    except Exception as e:
        logger.warning(f"Error querying public TvAppSlide list: {e}")

    # Fallback active slides
    return [s for s in INITIAL_TV_APP_SLIDES if s.is_active]


def _sync_fetch_image_bytes(url: str):
    """Fetches image bytes server-side bypassing SSL & HTTP referrer restrictions."""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
        }
    )
    ctx = ssl._create_unverified_context()
    with urllib.request.urlopen(req, context=ctx, timeout=15) as response:
        if response.status in (200, 206):
            content_type = response.headers.get("Content-Type", "image/png")
            return response.read(), content_type
    return None, None


@router.get(
    "/logo-proxy",
    summary="Channel Logo Proxy Endpoint",
)
async def proxy_channel_logo(url: str):
    """
    Proxies channel logo images server-side to bypass HTTP mixed-content restrictions in web browsers.
    """
    if not url:
        raise HTTPException(status_code=400, detail="URL parameter is required.")

    decoded_url = urllib.parse.unquote(url)
    if not decoded_url.startswith("http://") and not decoded_url.startswith("https://"):
        raise HTTPException(status_code=400, detail="Invalid URL format.")

    try:
        image_bytes, content_type = await asyncio.to_thread(_sync_fetch_image_bytes, decoded_url)
        if image_bytes and content_type:
            return Response(
                content=image_bytes,
                media_type=content_type,
                headers={
                    "Cache-Control": "public, max-age=86400",
                    "Access-Control-Allow-Origin": "*",
                },
            )
    except Exception as e:
        logger.warning(f"Error proxying channel logo image from ({decoded_url}): {e}")

    raise HTTPException(status_code=404, detail="Could not fetch image from remote server.")
