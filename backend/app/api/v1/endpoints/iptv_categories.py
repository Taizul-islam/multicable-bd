import logging
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models import IptvCategory, User
from app.core.security import get_current_admin_user

logger = logging.getLogger("uvicorn")
router = APIRouter()


class IptvCategoryItem(BaseModel):
    id: int
    name: str
    slug: str
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class CreateIptvCategoryRequest(BaseModel):
    name: str


@router.get("", response_model=List[IptvCategoryItem], summary="Get All IPTV Categories")
@router.get("/", response_model=List[IptvCategoryItem], summary="Get All IPTV Categories")
async def get_iptv_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(IptvCategory).order_by(IptvCategory.id.asc()))
    categories = result.scalars().all()
    return [
        IptvCategoryItem(
            id=cat.id,
            name=cat.name,
            slug=cat.slug,
            created_at=cat.created_at.isoformat() if cat.created_at else None,
        )
        for cat in categories
    ]


@router.post("", status_code=status.HTTP_201_CREATED, summary="Add IPTV Category")
@router.post("/", status_code=status.HTTP_201_CREATED, summary="Add IPTV Category")
async def create_iptv_category(payload: CreateIptvCategoryRequest, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Category name cannot be empty.")
    
    slug = name.lower().replace(" ", "_").replace("-", "_")

    existing = await db.execute(select(IptvCategory).where(IptvCategory.name == name))
    if existing.scalars().first():
        raise HTTPException(status_code=400, detail=f"Category '{name}' already exists.")

    new_cat = IptvCategory(name=name, slug=slug)
    db.add(new_cat)
    await db.commit()
    await db.refresh(new_cat)

    return {
        "success": True,
        "message": f"Category '{new_cat.name}' added successfully!",
        "category_id": new_cat.id,
    }


@router.delete("/{category_id}", summary="Delete IPTV Category")
@router.delete("/{category_id}/", summary="Delete IPTV Category")
async def delete_iptv_category(category_id: int, db: AsyncSession = Depends(get_db), admin_user: User = Depends(get_current_admin_user)):
    result = await db.execute(select(IptvCategory).where(IptvCategory.id == category_id))
    cat = result.scalars().first()
    if not cat:
        raise HTTPException(status_code=404, detail=f"Category ID {category_id} not found.")

    await db.delete(cat)
    await db.commit()

    return {"success": True, "message": f"Category '{cat.name}' deleted successfully."}
