import logging
from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models import TvAppSlide

logger = logging.getLogger("uvicorn")
router = APIRouter()


class TvAppSlideItem(BaseModel):
    id: int
    title: str
    image_url: str
    target_type: str = "category"
    target_value: str = ""
    order_num: int = 0
    is_active: bool = True
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


@router.get(
    "/tv-slides",
    response_model=List[TvAppSlideItem],
    summary="Get List of Active Android TV App Carousel Banners (Public)",
)
async def get_public_tv_slides(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(
            select(TvAppSlide)
            .where(TvAppSlide.is_active == True)
            .order_by(TvAppSlide.order_num.asc(), TvAppSlide.id.desc())
        )
        slides = result.scalars().all()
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
        logger.warning(f"Error querying active TvAppSlide from PostgreSQL: {e}")

    return []
