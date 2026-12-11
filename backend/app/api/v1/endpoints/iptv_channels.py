import json
import logging
import urllib.request
import asyncio
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models import IptvChannel, User
from app.core.security import get_current_admin_user

logger = logging.getLogger("uvicorn")
router = APIRouter()

MEDIAMTX_API_URL = "http://127.0.0.1:9997/v3/config/paths"





def _sync_mediamtx_post(slug: str, source_url: str):
    try:
        data = json.dumps({"source": source_url, "sourceOnDemand": False}).encode("utf-8")
        req = urllib.request.Request(
            f"{MEDIAMTX_API_URL}/add/{slug}",
            data=data,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status
    except Exception as e:
        logger.warning(f"Failed to communicate with MediaMTX: {e}")
        return None


def _sync_mediamtx_delete(slug: str):
    try:
        req = urllib.request.Request(
            f"{MEDIAMTX_API_URL}/delete/{slug}",
            method="DELETE",
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status
    except Exception as e:
        logger.warning(f"Failed to delete path from MediaMTX: {e}")
        return None


class IptvChannelItem(BaseModel):
    id: int
    name: str
    slug: str
    category: str
    source_url: str
    bitrate: Optional[str] = "5.0 Mbps (H.264)"
    logo_url: Optional[str] = None
    hls_url: str
    ts_url: str
    m3u_url: str
    is_active: bool = True
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class CreateIptvChannelRequest(BaseModel):
    name: str
    slug: str
    category: str = "Sports"
    source_url: str
    bitrate: Optional[str] = "5.0 Mbps (H.264)"
    logo_url: Optional[str] = None
    is_active: bool = True


@router.get("/iptv-channels", response_model=List[IptvChannelItem], summary="Get All IPTV Channels")
@router.get("/iptv-channels/", response_model=List[IptvChannelItem], summary="Get All IPTV Channels")
async def get_iptv_channels(request: Request, db: AsyncSession = Depends(get_db)):
    base_domain = request.url.hostname or "localhost"
    port = request.url.port
    port_suffix = f":{port}" if port and port not in [80, 443] else ""
    scheme = request.url.scheme or "http"

    result = await db.execute(select(IptvChannel).order_by(IptvChannel.id.desc()))
    channels = result.scalars().all()
    return [
        IptvChannelItem(
            id=c.id,
            name=c.name,
            slug=c.slug,
            category=c.category,
            source_url=c.source_url,
            bitrate=c.bitrate,
            logo_url=c.logo_url,
            hls_url=f"{scheme}://{base_domain}{port_suffix}/{c.slug}/index.m3u8",
            ts_url=f"{scheme}://{base_domain}{port_suffix}/{c.slug}/index.ts",
            m3u_url=f"{scheme}://{base_domain}{port_suffix}/api/v1/admin/iptv-channels/{c.slug}/playlist.m3u",
            is_active=c.is_active,
            created_at=c.created_at.isoformat() if c.created_at else None,
        )
        for c in channels
    ]


@router.get("/iptv-channels/{slug}/playlist.m3u", summary="Download Channel .m3u Playlist")
@router.get("/iptv-channels/{slug}/playlist.m3u/", summary="Download Channel .m3u Playlist")
async def get_channel_m3u_playlist(slug: str, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(IptvChannel).where(IptvChannel.slug == slug))
    channel = result.scalars().first()
    if not channel:
        raise HTTPException(status_code=404, detail=f"Channel slug '{slug}' not found.")
    
    base_domain = request.url.hostname or "localhost"
    port = request.url.port
    port_suffix = f":{port}" if port and port not in [80, 443] else ""
    scheme = request.url.scheme or "http"

    hls_url = f"{scheme}://{base_domain}{port_suffix}/{channel.slug}/index.m3u8"
    m3u_content = f"""#EXTM3U
#EXTINF:-1 tvg-id="{channel.slug}" tvg-name="{channel.name}" group-title="{channel.category}",{channel.name}
{hls_url}
"""
    return Response(
        content=m3u_content,
        media_type="audio/x-mpegurl",
        headers={"Content-Disposition": f'attachment; filename="{channel.slug}.m3u"'}
    )


@router.post("/iptv-channels/", status_code=status.HTTP_201_CREATED, summary="Add IPTV Channel & Sync with MediaMTX")
async def create_iptv_channel(payload: CreateIptvChannelRequest, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    # 1. Sync with MediaMTX Control API asynchronously using thread
    await asyncio.to_thread(_sync_mediamtx_post, payload.slug.strip(), payload.source_url.strip())

    # 2. Save to PostgreSQL DB
    new_channel = IptvChannel(
        name=payload.name.strip(),
        slug=payload.slug.strip().lower(),
        category=payload.category.strip(),
        source_url=payload.source_url.strip(),
        bitrate=payload.bitrate,
        logo_url=payload.logo_url,
        is_active=payload.is_active,
    )
    db.add(new_channel)
    await db.commit()
    await db.refresh(new_channel)

    return {
        "success": True,
        "message": f"Channel '{new_channel.name}' added and synchronized with MediaMTX successfully!",
        "channel_id": new_channel.id,
        "hls_playback_url": f"https://stream.multicablebd.com/{new_channel.slug}/index.m3u8"
    }


@router.delete("/iptv-channels/{channel_id}", summary="Delete IPTV Channel & Remove from MediaMTX")
@router.delete("/iptv-channels/{channel_id}/", summary="Delete IPTV Channel & Remove from MediaMTX")
async def delete_iptv_channel(channel_id: int, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    result = await db.execute(select(IptvChannel).where(IptvChannel.id == channel_id))
    channel = result.scalars().first()
    if not channel:
        raise HTTPException(status_code=404, detail=f"Channel ID {channel_id} not found.")

    # Remove from MediaMTX Control API
    await asyncio.to_thread(_sync_mediamtx_delete, channel.slug)

    await db.delete(channel)
    await db.commit()

    return {"success": True, "message": f"Channel '{channel.name}' deleted successfully."}


class UpdateIptvChannelRequest(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    category: Optional[str] = None
    source_url: Optional[str] = None
    bitrate: Optional[str] = None
    logo_url: Optional[str] = None
    is_active: Optional[bool] = None


@router.put("/iptv-channels/{channel_id}", summary="Update IPTV Channel & Sync with MediaMTX")
@router.put("/iptv-channels/{channel_id}/", summary="Update IPTV Channel & Sync with MediaMTX")
async def update_iptv_channel(channel_id: int, payload: UpdateIptvChannelRequest, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    result = await db.execute(select(IptvChannel).where(IptvChannel.id == channel_id))
    channel = result.scalars().first()
    if not channel:
        raise HTTPException(status_code=404, detail=f"Channel ID {channel_id} not found.")

    old_slug = channel.slug

    if payload.name is not None:
        channel.name = payload.name.strip()
    if payload.slug is not None:
        channel.slug = payload.slug.strip().lower()
    if payload.category is not None:
        channel.category = payload.category.strip()
    if payload.source_url is not None:
        channel.source_url = payload.source_url.strip()
    if payload.bitrate is not None:
        channel.bitrate = payload.bitrate
    if payload.logo_url is not None:
        channel.logo_url = payload.logo_url
    if payload.is_active is not None:
        channel.is_active = payload.is_active

    await db.commit()
    await db.refresh(channel)

    if old_slug != channel.slug:
        await asyncio.to_thread(_sync_mediamtx_delete, old_slug)
    await asyncio.to_thread(_sync_mediamtx_post, channel.slug, channel.source_url)

    return {"success": True, "message": f"Channel '{channel.name}' updated successfully."}


class ImportM3uRequest(BaseModel):
    m3u_content: str


@router.post("/iptv-channels/import-m3u", summary="Bulk Import Channels from M3U Playlist")
@router.post("/iptv-channels/import-m3u/", summary="Bulk Import Channels from M3U Playlist")
async def import_m3u_channels(payload: ImportM3uRequest, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    try:
        if not payload.m3u_content:
            raise HTTPException(status_code=400, detail="M3U content is empty.")

        lines = payload.m3u_content.splitlines()
        imported_count = 0
        current_name = "Stream Channel"
        current_logo = None
        current_group = "General"
        channels_to_sync = []

        for line in lines:
            line = line.strip()
            if line.startswith("#EXTINF:"):
                try:
                    parts = line.split(",", 1)
                    if len(parts) > 1:
                        current_name = parts[1].strip()
                    meta = parts[0]
                    if 'tvg-logo="' in meta:
                        logo_part = meta.split('tvg-logo="')[1]
                        current_logo = logo_part.split('"')[0]
                    if 'group-title="' in meta:
                        group_part = meta.split('group-title="')[1]
                        current_group = group_part.split('"')[0]
                except Exception:
                    pass
            elif line and not line.startswith("#"):
                source_url = line
                slug_base = "".join(c if c.isalnum() else "_" for c in current_name.lower()).strip("_")
                if not slug_base:
                    slug_base = "channel"
                slug = slug_base
                counter = 1
                while True:
                    existing = await db.execute(select(IptvChannel).where(IptvChannel.slug == slug))
                    if not existing.scalars().first():
                        break
                    slug = f"{slug_base}_{counter}"
                    counter += 1

                new_ch = IptvChannel(
                    name=current_name,
                    slug=slug,
                    category=current_group or "General",
                    source_url=source_url,
                    bitrate="5.0 Mbps (H.264)",
                    logo_url=current_logo,
                    is_active=True,
                )
                db.add(new_ch)
                channels_to_sync.append((slug, source_url))
                imported_count += 1
                current_name = "Stream Channel"
                current_logo = None
                current_group = "General"

        await db.commit()

        async def background_sync():
            for slug, src in channels_to_sync:
                try:
                    await asyncio.to_thread(_sync_mediamtx_post, slug, src)
                except Exception:
                    pass

        asyncio.create_task(background_sync())

        return {
            "success": True,
            "imported_count": imported_count,
            "message": f"Successfully imported {imported_count} channels from M3U playlist!",
        }
    except Exception as e:
        logger.error(f"Error importing M3U playlist: {e}")
        raise HTTPException(status_code=500, detail=str(e))
