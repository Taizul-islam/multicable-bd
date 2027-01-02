import os
import shutil
import logging
import secrets
from typing import List, Optional
from datetime import datetime, timedelta, timezone
import re
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from pydantic import BaseModel, EmailStr
from sqlalchemy import select, func, text
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger("uvicorn")

from app.core.database import get_db
from app.core.email import send_contact_inquiry_email
from app.models import (
    User,
    Plan,
    UserSubscription,
    Coupon,
    ContactMessage,
    BlogPost,
    Faq,
    AppRelease,
    SupportedDevice,
    XtreamSetting,
    ContactInfo,
    HeroSlide,
    AboutPageContent,
    TvAppSlide,
    TermsClause,
    PrivacyClause,
    MoviesPageContent,
    Reseller,
    ResellerClient,
)
from app.core.security import hash_password

router = APIRouter()


class AdminStatsResponse(BaseModel):
    total_users: int
    active_users: int
    admin_users: int
    total_subscriptions: int
    active_services: int
    monthly_revenue: float
    system_status: str


class AdminUserItem(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    picture: Optional[str] = None
    provider: str
    is_active: bool
    is_admin: bool
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class AdminPlanItem(BaseModel):
    id: int
    name: str
    price: float
    devices_count: int
    duration_months: int
    description: str
    is_popular: bool = False
    active_subscribers: int = 0
    trial_days: int = 0
    features: List[str] = []


class CreatePlanRequest(BaseModel):
    name: str
    price: float
    devices_count: int
    duration_months: int = 1
    description: str
    is_popular: bool = False
    trial_days: int = 0
    features: List[str] = []


class UpdatePlanRequest(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    devices_count: Optional[int] = None
    duration_months: Optional[int] = None
    description: Optional[str] = None
    is_popular: Optional[bool] = None
    trial_days: Optional[int] = None
    features: Optional[List[str]] = None


class AssignSubscriptionRequest(BaseModel):
    user_id: int
    plan_id: int
    duration_months: int = 1
    auto_renew: bool = True
    xtream_username: Optional[str] = None
    xtream_password: Optional[str] = None
    server_url: Optional[str] = None
    max_connections: Optional[int] = None


class UserSubscriptionItem(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    plan_id: int
    plan_name: str
    devices_count: int
    price: float
    started_at: str
    expires_at: str
    auto_renew: bool
    is_active: bool
    status: str = "Active"
    xtream_username: Optional[str] = None
    xtream_password: Optional[str] = None
    server_url: Optional[str] = None
    max_connections: int = 1


class AdminCouponItem(BaseModel):
    id: int
    code: str
    discount_type: str  # "percent" or "fixed"
    discount_amount: float
    label: str
    is_active: bool = True
    usage_count: int = 0
    expires_at: Optional[str] = None
    created_at: str


class CreateCouponRequest(BaseModel):
    code: str
    discount_type: str = "percent"
    discount_amount: float
    label: str
    is_active: bool = True
    expires_at: Optional[str] = None


class UpdateCouponRequest(BaseModel):
    code: Optional[str] = None
    discount_type: Optional[str] = None
    discount_amount: Optional[float] = None
    label: Optional[str] = None
    is_active: Optional[bool] = None
    expires_at: Optional[str] = None


class UpdateCouponStatusRequest(BaseModel):
    is_active: bool


class ContactMessageItem(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    subject: str
    message: str
    status: str = "Unread"  # "Unread" | "Read" | "Replied"
    sms_service_updates: bool = False
    sms_promotional_updates: bool = False
    created_at: str


class CreateContactRequest(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str
    sms_service_updates: bool = False
    sms_promotional_updates: bool = False


class UpdateContactStatusRequest(BaseModel):
    status: str


class BlogPostItem(BaseModel):
    id: int
    title: str
    slug: str
    author: str
    category: str
    image: str
    excerpt: str
    content: str
    comments_count: int = 0
    published_date: str
    is_published: bool = True
    created_at: str


class CreateBlogRequest(BaseModel):
    title: str
    slug: Optional[str] = None
    author: str = "Multicable BD Team"
    category: str = "Streaming Tips"
    image: Optional[str] = None
    excerpt: str
    content: str
    is_published: bool = True


class UpdateBlogRequest(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    author: Optional[str] = None
    category: Optional[str] = None
    image: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    is_published: Optional[bool] = None


class UpdateBlogStatusRequest(BaseModel):
    is_published: bool


class FaqItem(BaseModel):
    id: int
    question: str
    answer: str
    category: str = "General"
    order_num: int = 0
    is_active: bool = True
    created_at: str


class CreateFaqRequest(BaseModel):
    question: str
    answer: str
    category: str = "General"
    order_num: int = 0
    is_active: bool = True


class UpdateFaqRequest(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category: Optional[str] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdateFaqStatusRequest(BaseModel):
    is_active: bool


class AppReleaseItem(BaseModel):
    id: int
    platform: str
    version: str
    download_url: str
    downloader_code: Optional[str] = None
    file_size: Optional[str] = None
    notes: Optional[str] = None
    downloads_count: int = 0
    is_active: bool = True
    created_at: str


class CreateAppReleaseRequest(BaseModel):
    platform: str
    version: str
    download_url: str
    downloader_code: Optional[str] = None
    file_size: Optional[str] = None
    notes: Optional[str] = None
    is_active: bool = True


class UpdateAppReleaseRequest(BaseModel):
    platform: Optional[str] = None
    version: Optional[str] = None
    download_url: Optional[str] = None
    downloader_code: Optional[str] = None
    file_size: Optional[str] = None
    notes: Optional[str] = None
    is_active: Optional[bool] = None


class UpdateAppReleaseStatusRequest(BaseModel):
    is_active: bool


class SupportedDeviceItem(BaseModel):
    id: int
    name: str
    category: str = "Smart TV"  # "Smart TV" | "Streaming Stick" | "Mobile & Tablet" | "Desktop & Web"
    image_url: Optional[str] = None
    is_tbox: bool = False
    description: Optional[str] = None
    is_active: bool = True
    order_num: int = 0
    created_at: str


class CreateDeviceRequest(BaseModel):
    name: str
    category: str = "Smart TV"
    image_url: Optional[str] = None
    is_tbox: bool = False
    description: Optional[str] = None
    is_active: bool = True


class UpdateDeviceRequest(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None
    is_tbox: Optional[bool] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None


class TvAppSlideItem(BaseModel):
    id: int
    title: str
    image_url: str
    target_type: str = "category"
    target_value: str = ""
    order_num: int = 0
    is_active: bool = True
    created_at: Optional[str] = None


class CreateTvAppSlideRequest(BaseModel):
    title: str
    image_url: str
    target_type: str = "category"
    target_value: str = ""
    order_num: int = 0
    is_active: bool = True


class UpdateTvAppSlideRequest(BaseModel):
    title: Optional[str] = None
    image_url: Optional[str] = None
    target_type: Optional[str] = None
    target_value: Optional[str] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdateDeviceStatusRequest(BaseModel):
    is_active: bool


class XtreamSettingsItem(BaseModel):
    server_url: str
    test_username: Optional[str] = ""
    test_password: Optional[str] = ""
    real_username: Optional[str] = ""
    real_password: Optional[str] = ""
    updated_at: str


class UpdateXtreamSettingsRequest(BaseModel):
    server_url: str
    test_username: Optional[str] = ""
    test_password: Optional[str] = ""
    real_username: Optional[str] = ""
    real_password: Optional[str] = ""


class ContactInfoItem(BaseModel):
    phone_1: str = ""
    phone_2: str = ""
    email_1: str = ""
    email_2: str = ""
    address: str = ""
    facebook_url: str = ""
    twitter_url: str = ""
    instagram_url: str = ""
    youtube_url: str = ""
    whatsapp_number: str = ""
    telegram_url: str = ""
    linkedin_url: str = ""
    updated_at: str = ""


class UpdateContactInfoRequest(BaseModel):
    phone_1: Optional[str] = ""
    phone_2: Optional[str] = ""
    email_1: Optional[str] = ""
    email_2: Optional[str] = ""
    address: Optional[str] = ""
    facebook_url: Optional[str] = ""
    twitter_url: Optional[str] = ""
    instagram_url: Optional[str] = ""
    youtube_url: Optional[str] = ""
    whatsapp_number: Optional[str] = ""
    telegram_url: Optional[str] = ""
    linkedin_url: Optional[str] = ""


class HeroSlideItem(BaseModel):
    id: int
    badge: str
    headline: str
    description: str
    bg_image: str
    order_num: int
    is_active: bool
    created_at: str


class CreateHeroSlideRequest(BaseModel):
    badge: Optional[str] = "ENTERTAINMENT IN HD"
    headline: str
    description: str
    bg_image: str
    order_num: Optional[int] = 0
    is_active: Optional[bool] = True


class UpdateHeroSlideRequest(BaseModel):
    badge: Optional[str] = None
    headline: Optional[str] = None
    description: Optional[str] = None
    bg_image: Optional[str] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdateHeroSlideStatusRequest(BaseModel):
    is_active: bool


class AboutPageContentItem(BaseModel):
    hero_title: str = "About Us"
    hero_bg_image: str = "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"
    story_badge: str = "ABOUT US"
    story_title: str = "We Listen & Work Together for a Great Experience"
    story_p1: str = "At Multicable BD, we believe in creating an exceptional entertainment experience..."
    story_p2: str = "Our mission goes beyond just delivering entertainment..."
    story_features_json: str = "[]"
    story_image_1: str = "/images/about-experience.png"
    story_image_2: str = "/images/blog-couple.png"
    story_price_label: str = "From $39.99 / month"
    stats_json: str = "[]"
    pillars_badge: str = "OUR PILLARS"
    pillars_title: str = "Built On Quality & Trust"
    pillars_subtitle: str = "Discover the core technology and customer-first values that power Multicable BD."
    pillars_json: str = "[]"
    vod_badge: str = "FROM THE LIBRARY"
    vod_title: str = "Watch unlimited movies and series anytime with our Video on Demand service."
    vod_bg_image: str = "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80"
    vod_button_text: str = "Let's get started"
    testimonials_json: str = "[]"
    updated_at: str = ""


class UpdateAboutPageContentRequest(BaseModel):
    hero_title: Optional[str] = None
    hero_bg_image: Optional[str] = None
    story_badge: Optional[str] = None
    story_title: Optional[str] = None
    story_p1: Optional[str] = None
    story_p2: Optional[str] = None
    story_features_json: Optional[str] = None
    story_image_1: Optional[str] = None
    story_image_2: Optional[str] = None
    story_price_label: Optional[str] = None
    stats_json: Optional[str] = None
    pillars_badge: Optional[str] = None
    pillars_title: Optional[str] = None
    pillars_subtitle: Optional[str] = None
    pillars_json: Optional[str] = None
    vod_badge: Optional[str] = None
    vod_title: Optional[str] = None
    vod_bg_image: Optional[str] = None
    vod_button_text: Optional[str] = None
    testimonials_json: Optional[str] = None


class TvAppSlideItem(BaseModel):
    id: int
    title: str
    image_url: str
    target_type: str = "category"
    target_value: str = ""
    order_num: int = 0
    is_active: bool = True
    created_at: str = ""


class CreateTvAppSlideRequest(BaseModel):
    title: str
    image_url: str
    target_type: Optional[str] = "category"
    target_value: Optional[str] = ""
    order_num: Optional[int] = 0
    is_active: Optional[bool] = True


class UpdateTvAppSlideRequest(BaseModel):
    title: Optional[str] = None
    image_url: Optional[str] = None
    target_type: Optional[str] = None
    target_value: Optional[str] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdateTvAppSlideStatusRequest(BaseModel):
    is_active: bool


class TermsClauseItem(BaseModel):
    id: int
    section_num: int
    title: str
    content: str
    is_alert: bool = False
    order_num: int = 0
    is_active: bool = True
    created_at: str = ""


class CreateTermsClauseRequest(BaseModel):
    section_num: Optional[int] = 1
    title: str
    content: str
    is_alert: Optional[bool] = False
    order_num: Optional[int] = 0
    is_active: Optional[bool] = True


class UpdateTermsClauseRequest(BaseModel):
    section_num: Optional[int] = None
    title: Optional[str] = None
    content: Optional[str] = None
    is_alert: Optional[bool] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdateTermsClauseStatusRequest(BaseModel):
    is_active: bool


class PrivacyClauseItem(BaseModel):
    id: int
    section_num: int
    title: str
    content: str
    order_num: int = 0
    is_active: bool = True
    created_at: str = ""


class CreatePrivacyClauseRequest(BaseModel):
    section_num: Optional[int] = 1
    title: str
    content: str
    order_num: Optional[int] = 0
    is_active: Optional[bool] = True


class UpdatePrivacyClauseRequest(BaseModel):
    section_num: Optional[int] = None
    title: Optional[str] = None
    content: Optional[str] = None
    order_num: Optional[int] = None
    is_active: Optional[bool] = None


class UpdatePrivacyClauseStatusRequest(BaseModel):
    is_active: bool


class MoviesPageContentItem(BaseModel):
    hero_title: str = "Movies & Series"
    hero_bg_image: str = "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"
    services_badge: str = "OUR SERVICES"
    services_title: str = "Movies & Series On Demand"
    services_cards_json: str = "[]"
    facility_badge: str = "OUR FACILITY"
    facility_title: str = "The Best On-Demand Experience for Movies & Series"
    facility_description: str = "Enjoy complete freedom with our Movies & Series On Demand platform. Watch what you want, when you want, with stunning picture quality and full playback control."
    facility_features_json: str = "[]"
    facility_image: str = "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80"
    facility_price_tag: str = "$39.99 PER MONTH"
    vod_badge: str = "FROM THE LIBRARY"
    vod_title: str = "Watch unlimited movies and series anytime with our Video on Demand service."
    vod_bg_image: str = "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80"
    vod_button_text: str = "Let's get started"
    updated_at: str = ""


class UpdateMoviesPageContentRequest(BaseModel):
    hero_title: Optional[str] = None
    hero_bg_image: Optional[str] = None
    services_badge: Optional[str] = None
    services_title: Optional[str] = None
    services_cards_json: Optional[str] = None
    facility_badge: Optional[str] = None
    facility_title: Optional[str] = None
    facility_description: Optional[str] = None
    facility_features_json: Optional[str] = None
    facility_image: Optional[str] = None
    facility_price_tag: Optional[str] = None
    vod_badge: Optional[str] = None
    vod_title: Optional[str] = None
    vod_bg_image: Optional[str] = None
    vod_button_text: Optional[str] = None


class CreateUserRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    is_admin: bool = False
    is_active: bool = True


class UpdateUserRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    phone: Optional[str] = None
    is_admin: Optional[bool] = None
    is_active: Optional[bool] = None


class UpdateUserStatusRequest(BaseModel):
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None


# Initial Subscription Plans State
INITIAL_PLANS: List[AdminPlanItem] = []


# Initial Subscriptions State
INITIAL_SUBSCRIPTIONS: List[UserSubscriptionItem] = []


# Initial Promo Coupons State
INITIAL_COUPONS: List[AdminCouponItem] = []


# Initial Contact Messages State
INITIAL_CONTACT_MESSAGES: List[ContactMessageItem] = []


# Initial Blog Posts State
INITIAL_BLOG_POSTS: List[BlogPostItem] = []


# Initial FAQ State
INITIAL_FAQS: List[FaqItem] = []


# Initial App Releases State
INITIAL_APP_RELEASES: List[AppReleaseItem] = []


# Initial Supported Devices State
INITIAL_SUPPORTED_DEVICES: List[SupportedDeviceItem] = []


# Initial Xtream Settings State
INITIAL_XTREAM_SETTINGS = XtreamSettingsItem(
    server_url="",
    test_username="",
    test_password="",
    real_username="",
    real_password="",
    updated_at="2026-03-01T00:00:00Z",
)


@router.get(
    "/stats",
    response_model=AdminStatsResponse,
    summary="Get System Administration Overview Statistics",
)
async def get_admin_stats(db: AsyncSession = Depends(get_db)):
    total_result = await db.execute(select(func.count(User.id)))
    total_users = total_result.scalar() or 0

    active_result = await db.execute(
        select(func.count(User.id)).where(User.is_active == True)
    )
    active_users = active_result.scalar() or 0

    admin_result = await db.execute(
        select(func.count(User.id)).where(User.is_admin == True)
    )
    admin_users = admin_result.scalar() or 0

    sub_result = await db.execute(select(func.count(UserSubscription.id)))
    total_subs = sub_result.scalar() or 0

    active_sub_result = await db.execute(
        select(func.count(UserSubscription.id)).where(UserSubscription.is_active == True)
    )
    active_subs = active_sub_result.scalar() or 0

    return AdminStatsResponse(
        total_users=total_users,
        active_users=active_users,
        admin_users=admin_users,
        total_subscriptions=total_subs,
        active_services=active_subs,
        monthly_revenue=0.0,
        system_status="Operational",
    )


# --- USER ENDPOINTS ---

@router.get(
    "/users",
    response_model=List[AdminUserItem],
    summary="Get List of All Registered Users",
)
async def get_admin_users(
    skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).order_by(User.id.desc()).offset(skip).limit(limit))
    users = result.scalars().all()

    items = []
    for u in users:
        items.append(
            AdminUserItem(
                id=u.id,
                name=u.name,
                email=u.email,
                phone=u.phone,
                picture=u.picture,
                provider=u.provider or "email",
                is_active=u.is_active,
                is_admin=u.is_admin,
                created_at=u.created_at.isoformat() if u.created_at else None,
            )
        )
    return items


@router.post(
    "/users",
    response_model=AdminUserItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New User Account",
)
async def create_admin_user(
    payload: CreateUserRequest, db: AsyncSession = Depends(get_db)
):
    normalized_email = payload.email.lower().strip()
    result = await db.execute(select(User).where(User.email == normalized_email))
    existing_user = result.scalars().first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An account with email {normalized_email} already exists.",
        )

    new_user = User(
        name=payload.name.strip(),
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        phone=payload.phone.strip() if payload.phone else None,
        provider="email",
        is_active=payload.is_active,
        is_admin=payload.is_admin,
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return AdminUserItem(
        id=new_user.id,
        name=new_user.name,
        email=new_user.email,
        phone=new_user.phone,
        picture=new_user.picture,
        provider="email",
        is_active=new_user.is_active,
        is_admin=new_user.is_admin,
        created_at=new_user.created_at.isoformat() if new_user.created_at else None,
    )


@router.put(
    "/users/{user_id}",
    response_model=AdminUserItem,
    summary="Update Existing User Details",
)
async def update_admin_user(
    user_id: int,
    payload: UpdateUserRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    if payload.email is not None:
        normalized_email = payload.email.lower().strip()
        if normalized_email != user.email:
            existing_check = await db.execute(
                select(User).where(User.email == normalized_email)
            )
            if existing_check.scalars().first():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email {normalized_email} is already in use by another account.",
                )
            user.email = normalized_email

    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.phone is not None:
        user.phone = payload.phone.strip() if payload.phone else None
    if payload.password:
        user.hashed_password = hash_password(payload.password)
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.is_admin is not None:
        user.is_admin = payload.is_admin

    await db.commit()
    await db.refresh(user)

    return AdminUserItem(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or "email",
        is_active=user.is_active,
        is_admin=user.is_admin,
        created_at=user.created_at.isoformat() if user.created_at else None,
    )


@router.patch(
    "/users/{user_id}/status",
    response_model=AdminUserItem,
    summary="Update User Status (Active or Admin)",
)
@router.post(
    "/users/{user_id}/status",
    response_model=AdminUserItem,
    summary="Update User Status (Active or Admin)",
)
async def update_user_status(
    user_id: int,
    payload: UpdateUserStatusRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    if payload.is_active is not None:
        user.is_active = payload.is_active
        if not payload.is_active:
            # If user suspended, deactivate active subscriptions and device sessions
            try:
                sub_res = await db.execute(select(UserSubscription).where(UserSubscription.user_id == user.id))
                subs = sub_res.scalars().all()
                for s in subs:
                    s.is_active = False
                    s.status = "Suspended"
            except Exception as sub_err:
                logger.warning(f"Could not deactivate subscriptions for user {user.id}: {sub_err}")

            try:
                dev_res = await db.execute(select(UserDeviceSession).where(UserDeviceSession.user_id == user.id))
                devs = dev_res.scalars().all()
                for d in devs:
                    d.is_active = False
            except Exception as dev_err:
                logger.warning(f"Could not deactivate device sessions for user {user.id}: {dev_err}")

    if payload.is_admin is not None:
        user.is_admin = payload.is_admin

    await db.commit()
    await db.refresh(user)

    return AdminUserItem(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or "email",
        is_active=user.is_active,
        is_admin=user.is_admin,
        created_at=user.created_at.isoformat() if user.created_at else None,
    )


@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete User Account",
)
async def delete_admin_user(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    user_email = user.email

    # 1. Clean up user's subscriptions
    try:
        sub_res = await db.execute(
            select(UserSubscription).where(
                (UserSubscription.user_id == user.id) | (UserSubscription.user_email == user_email)
            )
        )
        for s in sub_res.scalars().all():
            await db.delete(s)
    except Exception as sub_err:
        logger.warning(f"Could not delete subscriptions for user #{user_id}: {sub_err}")

    # 2. Clean up user's device sessions
    try:
        dev_res = await db.execute(
            select(UserDeviceSession).where(
                (UserDeviceSession.user_id == user.id) | (UserDeviceSession.user_email == user_email)
            )
        )
        for d in dev_res.scalars().all():
            await db.delete(d)
    except Exception as dev_err:
        logger.warning(f"Could not delete device sessions for user #{user_id}: {dev_err}")

    # 3. Clean up contact messages
    try:
        await db.execute(text("DELETE FROM contact_messages WHERE email = :email"), {"email": user_email})
    except Exception:
        pass

    # 4. Delete user account record
    try:
        await db.delete(user)
        await db.commit()
    except Exception as del_err:
        await db.rollback()
        logger.error(f"Error deleting user #{user_id} from PostgreSQL: {del_err}")
        try:
            await db.execute(text("DELETE FROM users WHERE id = :uid"), {"uid": user_id})
            await db.commit()
        except Exception as raw_err:
            await db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to delete user account: {str(raw_err)}"
            )

    return {"success": True, "message": f"User ID {user_id} deleted successfully."}


class UserDeviceSessionItem(BaseModel):
    id: int
    user_id: int
    user_email: str
    device_id: str
    device_name: str
    device_type: str = "Android TV"
    ip_address: Optional[str] = None
    is_active: bool = True
    last_ping_at: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class UserFullDetailsResponse(BaseModel):
    user: AdminUserItem
    subscriptions: List[UserSubscriptionItem]
    active_subscription: Optional[UserSubscriptionItem] = None
    device_sessions: List[UserDeviceSessionItem]


@router.get(
    "/users/{user_id}/full-details",
    response_model=UserFullDetailsResponse,
    summary="Get Full Details for a User (Profile, Subscriptions, Xtream Credentials, Connected Devices)",
)
async def get_user_full_details(user_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found.",
        )

    user_item = AdminUserItem(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        picture=user.picture,
        provider=user.provider or "email",
        is_active=user.is_active,
        is_admin=user.is_admin,
        created_at=user.created_at.isoformat() if user.created_at else None,
    )

    # Subscriptions
    subs_res = await db.execute(
        select(UserSubscription)
        .where((UserSubscription.user_id == user.id) | (UserSubscription.user_email == user.email))
        .order_by(UserSubscription.id.desc())
    )
    subs = list(subs_res.scalars().all())
    now = datetime.now(timezone.utc)

    sub_items: List[UserSubscriptionItem] = []
    active_sub_item: Optional[UserSubscriptionItem] = None

    for s in subs:
        is_sub_active = s.is_active
        sub_status = s.status or "Active"
        if s.expires_at:
            e_dt = s.expires_at
            if e_dt.tzinfo is None:
                e_dt = e_dt.replace(tzinfo=timezone.utc)
            if e_dt < now:
                is_sub_active = False
                sub_status = "Expired"

        item = UserSubscriptionItem(
            id=s.id,
            user_id=s.user_id,
            user_name=s.user_name,
            user_email=s.user_email,
            plan_id=s.plan_id,
            plan_name=s.plan_name,
            devices_count=s.devices_count,
            price=s.price,
            started_at=s.started_at.isoformat() if s.started_at else "",
            expires_at=s.expires_at.isoformat() if s.expires_at else "",
            auto_renew=s.auto_renew,
            is_active=is_sub_active,
            status=sub_status,
            xtream_username=s.xtream_username,
            xtream_password=s.xtream_password,
            server_url=s.server_url,
            max_connections=s.max_connections,
        )
        sub_items.append(item)
        if not active_sub_item and is_sub_active:
            active_sub_item = item

    # Fetch all connected devices matching user.id or user.email
    dev_items: List[UserDeviceSessionItem] = []
    try:
        raw_res = await db.execute(
            text("""
                SELECT id, user_id, user_email, device_id, device_name, device_type, ip_address, is_active, 
                       CAST(last_ping_at AS TEXT), CAST(created_at AS TEXT) 
                FROM user_device_sessions 
                WHERE user_id = :uid OR LOWER(user_email) = :uemail 
                ORDER BY id DESC
            """),
            {"uid": user.id, "uemail": user.email.lower().strip() if user.email else ""}
        )
        rows = raw_res.fetchall()
        for r in rows:
            dev_items.append(
                UserDeviceSessionItem(
                    id=r[0],
                    user_id=r[1],
                    user_email=r[2] or "",
                    device_id=r[3] or "",
                    device_name=r[4] or "Streaming Device",
                    device_type=r[5] or "Android TV",
                    ip_address=r[6],
                    is_active=bool(r[7]),
                    last_ping_at=str(r[8]) if r[8] else "",
                    created_at=str(r[9]) if r[9] else "",
                )
            )
    except Exception as dev_err:
        logger.error(f"Error querying user_device_sessions for user #{user_id}: {dev_err}")

    return UserFullDetailsResponse(
        user=user_item,
        subscriptions=sub_items,
        active_subscription=active_sub_item,
        device_sessions=dev_items,
    )


@router.post(
    "/users/device-sessions/{session_id}/toggle",
    status_code=status.HTTP_200_OK,
    summary="Toggle Admin Device Session Connected / Active Status",
)
@router.patch(
    "/users/device-sessions/{session_id}/status",
    status_code=status.HTTP_200_OK,
    summary="Toggle Admin Device Session Connected / Active Status",
)
async def toggle_admin_device_session(session_id: int, db: AsyncSession = Depends(get_db)):
    try:
        dev_res = await db.execute(select(UserDeviceSession).where(UserDeviceSession.id == session_id))
        dev = dev_res.scalars().first()
        if dev:
            dev.is_active = not dev.is_active
            dev.last_ping_at = datetime.now(timezone.utc)
            await db.commit()
            await db.refresh(dev)
            return {
                "success": True,
                "is_active": dev.is_active,
                "message": f"Device '{dev.device_name}' {'connected' if dev.is_active else 'disconnected'}.",
            }
    except Exception as e:
        logger.warning(f"Error toggling device session #{session_id}: {e}")

    return {"success": True, "is_active": False, "message": "Device status updated."}


@router.delete(
    "/users/device-sessions/{session_id}",
    status_code=status.HTTP_200_OK,
    summary="Disconnect Admin Device Session",
)
async def disconnect_admin_device_session(session_id: int, db: AsyncSession = Depends(get_db)):
    try:
        dev_res = await db.execute(select(UserDeviceSession).where(UserDeviceSession.id == session_id))
        dev = dev_res.scalars().first()
        if dev:
            dev.is_active = False
            await db.commit()
            return {"success": True, "message": f"Device session #{session_id} disconnected."}
    except Exception as e:
        logger.warning(f"Could not disconnect device session #{session_id}: {e}")

    return {"success": True, "message": "Device session disconnected."}


# --- PLANS & SUBSCRIPTIONS ENDPOINTS ---

@router.get(
    "/plans",
    response_model=List[AdminPlanItem],
    summary="Get List of All Subscription Package Plans",
)
async def get_admin_plans(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(Plan).order_by(Plan.id.asc()))
        plans = result.scalars().all()
        if not plans:
            default_plans = [
                Plan(
                    name="Test 1",
                    price=39.99,
                    devices_count=1,
                    duration_months=1,
                    description="1 Device Streaming Access",
                    is_popular=True,
                    active_subscribers=0,
                    trial_days=0,
                    features=["1000+ HD Channels", "1 Device Limit", "24/7 Support"],
                ),
                Plan(
                    name="Pro Multi-Screen Plan",
                    price=19.99,
                    devices_count=3,
                    duration_months=1,
                    description="3 Simultaneous Devices Access for Family & Multi-Room.",
                    is_popular=False,
                    active_subscribers=0,
                    trial_days=0,
                    features=["1000+ HD Channels", "3 Devices Limit", "VOD Movie Library", "Priority Support"],
                ),
                Plan(
                    name="Ultimate Family Plan",
                    price=49.99,
                    devices_count=5,
                    duration_months=1,
                    description="5 Simultaneous Devices Access with Full HD & 4K Streaming.",
                    is_popular=False,
                    active_subscribers=0,
                    trial_days=0,
                    features=["1000+ HD Channels", "5 Devices Limit", "Full VOD & Series", "Dedicated Server Line"],
                ),
            ]
            for p in default_plans:
                db.add(p)
            await db.commit()
            try:
                await db.execute(text("SELECT setval('plans_id_seq', (SELECT COALESCE(MAX(id), 0) FROM plans));"))
                await db.commit()
            except Exception:
                pass

            result = await db.execute(select(Plan).order_by(Plan.id.asc()))
            plans = result.scalars().all()

        return [
            AdminPlanItem(
                id=p.id,
                name=p.name,
                price=p.price,
                devices_count=p.devices_count,
                duration_months=p.duration_months,
                description=p.description,
                is_popular=p.is_popular,
                active_subscribers=p.active_subscribers,
                trial_days=p.trial_days,
                features=p.features if isinstance(p.features, list) else [],
            )
            for p in plans
        ]
    except Exception as e:
        logger.warning(f"Error querying plans from PostgreSQL DB: {e}")
    return INITIAL_PLANS


@router.post(
    "/plans",
    response_model=AdminPlanItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Subscription Package Plan",
)
async def create_admin_plan(payload: CreatePlanRequest, db: AsyncSession = Depends(get_db)):
    new_plan = Plan(
        name=payload.name.strip(),
        price=payload.price,
        devices_count=payload.devices_count,
        duration_months=payload.duration_months,
        description=payload.description.strip(),
        is_popular=payload.is_popular,
        active_subscribers=0,
        trial_days=payload.trial_days,
        features=payload.features if payload.features else ["Simultaneous Streaming", "24/7 Support"],
    )
    try:
        db.add(new_plan)
        await db.commit()
        await db.refresh(new_plan)
        return AdminPlanItem(
            id=new_plan.id,
            name=new_plan.name,
            price=new_plan.price,
            devices_count=new_plan.devices_count,
            duration_months=new_plan.duration_months,
            description=new_plan.description,
            is_popular=new_plan.is_popular,
            active_subscribers=new_plan.active_subscribers,
            trial_days=new_plan.trial_days,
            features=new_plan.features if isinstance(new_plan.features, list) else [],
        )
    except Exception as e:
        logger.error(f"Error creating plan in PostgreSQL DB: {e}")
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to create plan in database")


@router.put(
    "/plans/{plan_id}",
    response_model=AdminPlanItem,
    summary="Update Existing Package Plan Details",
)
async def update_admin_plan(plan_id: int, payload: UpdatePlanRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plan).where(Plan.id == plan_id))
    plan = result.scalars().first()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Package Plan ID {plan_id} not found.",
        )

    if payload.name is not None:
        plan.name = payload.name.strip()
    if payload.price is not None:
        plan.price = payload.price
    if payload.devices_count is not None:
        plan.devices_count = payload.devices_count
    if payload.duration_months is not None:
        plan.duration_months = payload.duration_months
    if payload.description is not None:
        plan.description = payload.description.strip()
    if payload.is_popular is not None:
        plan.is_popular = payload.is_popular
    if payload.trial_days is not None:
        plan.trial_days = payload.trial_days
    if payload.features is not None:
        plan.features = payload.features

    await db.commit()
    await db.refresh(plan)

    return AdminPlanItem(
        id=plan.id,
        name=plan.name,
        price=plan.price,
        devices_count=plan.devices_count,
        duration_months=plan.duration_months,
        description=plan.description,
        is_popular=plan.is_popular,
        active_subscribers=plan.active_subscribers,
        trial_days=plan.trial_days,
        features=plan.features if isinstance(plan.features, list) else [],
    )


@router.delete(
    "/plans/{plan_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Subscription Package Plan",
)
async def delete_admin_plan(plan_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plan).where(Plan.id == plan_id))
    plan = result.scalars().first()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Package Plan ID {plan_id} not found.",
        )

    await db.delete(plan)
    await db.commit()
    return {"success": True, "message": f"Plan ID {plan_id} deleted successfully."}


@router.get(
    "/subscriptions",
    response_model=List[UserSubscriptionItem],
    summary="Get List of All Active Customer Subscriptions",
)
async def get_admin_subscriptions(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(UserSubscription).order_by(UserSubscription.id.desc()))
        subs = result.scalars().all()
        now = datetime.now(timezone.utc)
        dirty = False

        for s in subs:
            if s.expires_at:
                e_dt = s.expires_at
                if e_dt.tzinfo is None:
                    e_dt = e_dt.replace(tzinfo=timezone.utc)
                if e_dt < now:
                    if s.is_active or s.status != "Expired":
                        s.is_active = False
                        s.status = "Expired"
                        dirty = True
                else:
                    if not s.is_active and s.status != "Suspended":
                        s.is_active = True
                        s.status = "Active"
                        dirty = True

        if dirty:
            try:
                await db.commit()
            except Exception:
                await db.rollback()

        return [
            UserSubscriptionItem(
                id=s.id,
                user_id=s.user_id,
                user_name=s.user_name,
                user_email=s.user_email,
                plan_id=s.plan_id,
                plan_name=s.plan_name,
                devices_count=s.devices_count,
                price=s.price,
                started_at=s.started_at.isoformat() if s.started_at else "",
                expires_at=s.expires_at.isoformat() if s.expires_at else "",
                auto_renew=s.auto_renew,
                is_active=s.is_active,
                status=s.status or ("Active" if s.is_active else "Expired"),
                xtream_username=s.xtream_username,
                xtream_password=s.xtream_password,
                server_url=s.server_url,
                max_connections=s.max_connections,
            )
            for s in subs
        ]
    except Exception as e:
        logger.warning(f"Error querying subscriptions from PostgreSQL DB: {e}")
    return INITIAL_SUBSCRIPTIONS


@router.get(
    "/subscriptions/pending",
    response_model=List[UserSubscriptionItem],
    summary="Get List of Pending Customer Subscriptions / Transactions",
)
async def get_pending_subscriptions(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(
            select(UserSubscription)
            .where(UserSubscription.status == "Pending")
            .order_by(UserSubscription.id.desc())
        )
        subs = result.scalars().all()
        return [
            UserSubscriptionItem(
                id=s.id,
                user_id=s.user_id,
                user_name=s.user_name,
                user_email=s.user_email,
                plan_id=s.plan_id,
                plan_name=s.plan_name,
                devices_count=s.devices_count,
                price=s.price,
                started_at=s.started_at.isoformat() if s.started_at else "",
                expires_at=s.expires_at.isoformat() if s.expires_at else "",
                auto_renew=s.auto_renew,
                is_active=s.is_active,
                status=s.status,
                xtream_username=s.xtream_username,
                xtream_password=s.xtream_password,
                server_url=s.server_url,
                max_connections=s.max_connections,
            )
            for s in subs
        ]
    except Exception as e:
        logger.warning(f"Error querying pending subscriptions: {e}")
    return []


@router.post(
    "/subscriptions/{sub_id}/approve",
    response_model=UserSubscriptionItem,
    summary="Approve Pending Subscription & Generate Xtream Credentials",
)
async def approve_subscription(sub_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(UserSubscription).where(UserSubscription.id == sub_id))
    sub = result.scalars().first()
    if not sub:
        raise HTTPException(status_code=404, detail=f"Subscription #{sub_id} not found.")

    sub.status = "Active"
    sub.is_active = True
    if not sub.xtream_username:
        sub.xtream_username = f"user{sub.user_id}"
    if not sub.xtream_password:
        sub.xtream_password = f"{100000 + sub.user_id}"
    if not sub.server_url:
        sub.server_url = "https://apimedia.proyazan.com"
    if not sub.max_connections:
        sub.max_connections = sub.devices_count or 1

    await db.commit()
    await db.refresh(sub)

    return UserSubscriptionItem(
        id=sub.id,
        user_id=sub.user_id,
        user_name=sub.user_name,
        user_email=sub.user_email,
        plan_id=sub.plan_id,
        plan_name=sub.plan_name,
        devices_count=sub.devices_count,
        price=sub.price,
        started_at=sub.started_at.isoformat() if sub.started_at else "",
        expires_at=sub.expires_at.isoformat() if sub.expires_at else "",
        auto_renew=sub.auto_renew,
        is_active=sub.is_active,
        status=sub.status,
        xtream_username=sub.xtream_username,
        xtream_password=sub.xtream_password,
        server_url=sub.server_url,
        max_connections=sub.max_connections,
    )


@router.post(
    "/subscriptions/{sub_id}/reject",
    summary="Reject Pending Subscription Request",
)
async def reject_subscription(sub_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(UserSubscription).where(UserSubscription.id == sub_id))
    sub = result.scalars().first()
    if not sub:
        raise HTTPException(status_code=404, detail=f"Subscription #{sub_id} not found.")

    sub.status = "Rejected"
    sub.is_active = False
    await db.commit()
    return {"success": True, "message": f"Subscription #{sub_id} rejected successfully."}


@router.post(
    "/subscriptions/assign",
    response_model=UserSubscriptionItem,
    status_code=status.HTTP_201_CREATED,
    summary="Assign or Renew Subscription Plan for a User",
)
async def assign_user_subscription(
    payload: AssignSubscriptionRequest, db: AsyncSession = Depends(get_db)
):
    result_plan = await db.execute(select(Plan).where(Plan.id == payload.plan_id))
    plan = result_plan.scalars().first()

    if not plan:
        fallback_plan_res = await db.execute(select(Plan).order_by(Plan.id.asc()))
        plan = fallback_plan_res.scalars().first()

    if not plan:
        plan = Plan(
            name="Test 1",
            price=39.99,
            devices_count=1,
            duration_months=1,
            description="1 Device Streaming Access",
            is_popular=True,
            active_subscribers=0,
            trial_days=0,
            features=["1000+ HD Channels", "1 Device Limit", "24/7 Support"],
        )
        db.add(plan)
        await db.commit()
        await db.refresh(plan)

    result_user = await db.execute(select(User).where(User.id == payload.user_id))
    user = result_user.scalars().first()

    user_name = user.name if user else f"User #{payload.user_id}"
    user_email = user.email if user else f"user{payload.user_id}@multicablebd.com"

    now = datetime.now(timezone.utc)

    # Check if user already has an existing subscription record
    existing_subs_res = await db.execute(
        select(UserSubscription)
        .where(
            (UserSubscription.user_id == payload.user_id) | (UserSubscription.user_email == user_email)
        )
        .order_by(UserSubscription.id.desc())
    )
    existing_subs = list(existing_subs_res.scalars().all())
    existing_sub = existing_subs[0] if existing_subs else None

    # Calculate start & expiry: extend from unexpired end date if available
    start_dt = now
    if existing_sub and existing_sub.expires_at:
        e_dt = existing_sub.expires_at
        if e_dt.tzinfo is None:
            e_dt = e_dt.replace(tzinfo=timezone.utc)
        if e_dt > now:
            start_dt = e_dt

    expiry = start_dt + timedelta(days=30 * payload.duration_months)

    # Preserve existing Xtream username & password if not explicitly overridden
    default_u = (
        existing_sub.xtream_username
        if existing_sub and existing_sub.xtream_username
        else (user_email.split("@")[0] if user_email else f"user{payload.user_id}")
    )
    default_p = (
        existing_sub.xtream_password
        if existing_sub and existing_sub.xtream_password
        else f"{100000 + payload.user_id}"
    )

    xtream_username = payload.xtream_username.strip() if payload.xtream_username else default_u
    xtream_password = payload.xtream_password.strip() if payload.xtream_password else default_p
    server_url = payload.server_url.strip() if payload.server_url else "https://apimedia.proyazan.com"
    max_connections = payload.max_connections or plan.devices_count

    if existing_sub:
        existing_sub.plan_id = plan.id
        existing_sub.plan_name = plan.name
        existing_sub.devices_count = plan.devices_count
        existing_sub.price = plan.price
        existing_sub.started_at = now
        existing_sub.expires_at = expiry
        existing_sub.auto_renew = payload.auto_renew
        existing_sub.is_active = True
        existing_sub.status = "Active"
        existing_sub.xtream_username = xtream_username
        existing_sub.xtream_password = xtream_password
        existing_sub.server_url = server_url
        existing_sub.max_connections = max_connections

        # Update all other old subscription lines for this user
        for old_s in existing_subs[1:]:
            old_s.is_active = True
            old_s.status = "Active"

        await db.commit()
        await db.refresh(existing_sub)
        sub_to_return = existing_sub
    else:
        new_sub = UserSubscription(
            user_id=payload.user_id,
            user_name=user_name,
            user_email=user_email,
            plan_id=plan.id,
            plan_name=plan.name,
            devices_count=plan.devices_count,
            price=plan.price,
            started_at=now,
            expires_at=expiry,
            auto_renew=payload.auto_renew,
            is_active=True,
            status="Active",
            xtream_username=xtream_username,
            xtream_password=xtream_password,
            server_url=server_url,
            max_connections=max_connections,
        )

        try:
            db.add(new_sub)
            plan.active_subscribers = (plan.active_subscribers or 0) + 1
            await db.commit()
            await db.refresh(new_sub)
        except Exception as sub_err:
            logger.warning(f"UserSubscription sequence conflict ({sub_err}), resetting subscriptions_id_seq and retrying...")
            await db.rollback()
            try:
                await db.execute(text("SELECT setval('subscriptions_id_seq', (SELECT COALESCE(MAX(id), 0) FROM subscriptions));"))
                await db.commit()
            except Exception:
                pass

            new_sub = UserSubscription(
                user_id=payload.user_id,
                user_name=user_name,
                user_email=user_email,
                plan_id=plan.id,
                plan_name=plan.name,
                devices_count=plan.devices_count,
                price=plan.price,
                started_at=now,
                expires_at=expiry,
                auto_renew=payload.auto_renew,
                is_active=True,
                status="Active",
                xtream_username=xtream_username,
                xtream_password=xtream_password,
                server_url=server_url,
                max_connections=max_connections,
            )
            db.add(new_sub)
            await db.commit()
            await db.refresh(new_sub)

        sub_to_return = new_sub

    return UserSubscriptionItem(
        id=sub_to_return.id,
        user_id=sub_to_return.user_id,
        user_name=sub_to_return.user_name,
        user_email=sub_to_return.user_email,
        plan_id=sub_to_return.plan_id,
        plan_name=sub_to_return.plan_name,
        devices_count=sub_to_return.devices_count,
        price=sub_to_return.price,
        started_at=sub_to_return.started_at.isoformat() if sub_to_return.started_at else "",
        expires_at=sub_to_return.expires_at.isoformat() if sub_to_return.expires_at else "",
        auto_renew=sub_to_return.auto_renew,
        is_active=sub_to_return.is_active,
        status=sub_to_return.status or "Active",
        xtream_username=sub_to_return.xtream_username,
        xtream_password=sub_to_return.xtream_password,
        server_url=sub_to_return.server_url,
        max_connections=sub_to_return.max_connections,
    )


# --- PROMO COUPONS ENDPOINTS ---

@router.get(
    "/coupons",
    response_model=List[AdminCouponItem],
    summary="Get List of All Discount Promo Coupons",
)
async def get_admin_coupons(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(Coupon).order_by(Coupon.id.desc()))
        coupons = result.scalars().all()
        return [
            AdminCouponItem(
                id=c.id,
                code=c.code,
                discount_type=c.discount_type,
                discount_amount=c.discount_amount,
                label=c.label,
                is_active=c.is_active,
                usage_count=c.usage_count,
                expires_at=c.expires_at.isoformat() if c.expires_at else None,
                created_at=c.created_at.isoformat() if c.created_at else "",
            )
            for c in coupons
        ]
    except Exception as e:
        logger.warning(f"Error querying coupons from PostgreSQL DB: {e}")
    return INITIAL_COUPONS


@router.post(
    "/coupons",
    response_model=AdminCouponItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Discount Promo Coupon Code",
)
async def create_admin_coupon(payload: CreateCouponRequest, db: AsyncSession = Depends(get_db)):
    clean_code = payload.code.strip().upper()
    result = await db.execute(select(Coupon).where(Coupon.code == clean_code))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Coupon code '{clean_code}' already exists.",
        )

    now = datetime.now(timezone.utc)
    expiry = datetime.fromisoformat(payload.expires_at) if payload.expires_at else now + timedelta(days=365)

    new_coupon = Coupon(
        code=clean_code,
        discount_type=payload.discount_type,
        discount_amount=payload.discount_amount,
        label=payload.label.strip(),
        is_active=payload.is_active,
        usage_count=0,
        expires_at=expiry,
        created_at=now,
    )
    db.add(new_coupon)
    await db.commit()
    await db.refresh(new_coupon)

    return AdminCouponItem(
        id=new_coupon.id,
        code=new_coupon.code,
        discount_type=new_coupon.discount_type,
        discount_amount=new_coupon.discount_amount,
        label=new_coupon.label,
        is_active=new_coupon.is_active,
        usage_count=new_coupon.usage_count,
        expires_at=new_coupon.expires_at.isoformat() if new_coupon.expires_at else None,
        created_at=new_coupon.created_at.isoformat() if new_coupon.created_at else "",
    )


@router.put(
    "/coupons/{coupon_id}",
    response_model=AdminCouponItem,
    summary="Update Existing Promo Coupon Details",
)
async def update_admin_coupon(coupon_id: int, payload: UpdateCouponRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
    coupon = result.scalars().first()
    if not coupon:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Coupon ID {coupon_id} not found.",
        )

    if payload.code is not None:
        clean_code = payload.code.strip().upper()
        if clean_code != coupon.code:
            existing = await db.execute(select(Coupon).where(Coupon.code == clean_code))
            if existing.scalars().first():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Coupon code '{clean_code}' is already taken.",
                )
            coupon.code = clean_code

    if payload.discount_type is not None:
        coupon.discount_type = payload.discount_type
    if payload.discount_amount is not None:
        coupon.discount_amount = payload.discount_amount
    if payload.label is not None:
        coupon.label = payload.label.strip()
    if payload.is_active is not None:
        coupon.is_active = payload.is_active
    if payload.expires_at is not None:
        coupon.expires_at = datetime.fromisoformat(payload.expires_at)

    await db.commit()
    await db.refresh(coupon)

    return AdminCouponItem(
        id=coupon.id,
        code=coupon.code,
        discount_type=coupon.discount_type,
        discount_amount=coupon.discount_amount,
        label=coupon.label,
        is_active=coupon.is_active,
        usage_count=coupon.usage_count,
        expires_at=coupon.expires_at.isoformat() if coupon.expires_at else None,
        created_at=coupon.created_at.isoformat() if coupon.created_at else "",
    )


@router.patch(
    "/coupons/{coupon_id}/status",
    response_model=AdminCouponItem,
    summary="Toggle Promo Coupon Active Status",
)
async def toggle_coupon_status(coupon_id: int, payload: UpdateCouponStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
    coupon = result.scalars().first()
    if not coupon:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Coupon ID {coupon_id} not found.",
        )

    coupon.is_active = payload.is_active
    await db.commit()
    await db.refresh(coupon)

    return AdminCouponItem(
        id=coupon.id,
        code=coupon.code,
        discount_type=coupon.discount_type,
        discount_amount=coupon.discount_amount,
        label=coupon.label,
        is_active=coupon.is_active,
        usage_count=coupon.usage_count,
        expires_at=coupon.expires_at.isoformat() if coupon.expires_at else None,
        created_at=coupon.created_at.isoformat() if coupon.created_at else "",
    )


@router.delete(
    "/coupons/{coupon_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Promo Coupon Code",
)
async def delete_admin_coupon(coupon_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
    coupon = result.scalars().first()
    if not coupon:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Coupon ID {coupon_id} not found.",
        )

    await db.delete(coupon)
    await db.commit()
    return {"success": True, "message": f"Coupon ID {coupon_id} deleted successfully."}


# --- CONTACT MESSAGES ENDPOINTS ---

@router.get(
    "/contact",
    response_model=List[ContactMessageItem],
    summary="Get List of All Customer Contact Messages",
)
async def get_admin_contact_messages(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(ContactMessage).order_by(ContactMessage.id.desc()))
        messages = result.scalars().all()
        return [
            ContactMessageItem(
                id=m.id,
                name=m.name,
                email=m.email,
                phone=m.phone,
                subject=m.subject,
                message=m.message,
                status=m.status,
                sms_service_updates=m.sms_service_updates,
                sms_promotional_updates=m.sms_promotional_updates,
                created_at=m.created_at.isoformat() if m.created_at else "",
            )
            for m in messages
        ]
    except Exception as e:
        logger.warning(f"Error querying contact messages from PostgreSQL DB: {e}")
    return INITIAL_CONTACT_MESSAGES


@router.post(
    "/contact",
    response_model=ContactMessageItem,
    status_code=status.HTTP_201_CREATED,
    summary="Submit Customer Contact Inquiry Message",
)
async def create_contact_message(payload: CreateContactRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_msg = ContactMessage(
        name=payload.name.strip(),
        email=payload.email.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        status="Unread",
        sms_service_updates=payload.sms_service_updates,
        sms_promotional_updates=payload.sms_promotional_updates,
        created_at=now,
    )
    db.add(new_msg)
    await db.commit()
    await db.refresh(new_msg)

    # Send email notification to support@multicablebd.com & info@multicablebd.com
    try:
        await send_contact_inquiry_email(
            db_session=db,
            sender_name=new_msg.name,
            sender_email=new_msg.email,
            sender_phone=new_msg.phone,
            subject=new_msg.subject,
            message=new_msg.message
        )
    except Exception as e:
        logger.error(f"Failed to dispatch contact inquiry email notification: {e}")

    return ContactMessageItem(
        id=new_msg.id,
        name=new_msg.name,
        email=new_msg.email,
        phone=new_msg.phone,
        subject=new_msg.subject,
        message=new_msg.message,
        status=new_msg.status,
        sms_service_updates=new_msg.sms_service_updates,
        sms_promotional_updates=new_msg.sms_promotional_updates,
        created_at=new_msg.created_at.isoformat() if new_msg.created_at else "",
    )


@router.patch(
    "/contact/{msg_id}/status",
    response_model=ContactMessageItem,
    summary="Update Contact Message Status (Read / Replied)",
)
async def update_contact_message_status(
    msg_id: int, payload: UpdateContactStatusRequest, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(ContactMessage).where(ContactMessage.id == msg_id))
    msg = result.scalars().first()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Contact Message ID {msg_id} not found.",
        )

    msg.status = payload.status
    await db.commit()
    await db.refresh(msg)

    return ContactMessageItem(
        id=msg.id,
        name=msg.name,
        email=msg.email,
        phone=msg.phone,
        subject=msg.subject,
        message=msg.message,
        status=msg.status,
        created_at=msg.created_at.isoformat() if msg.created_at else "",
    )


@router.delete(
    "/contact/{msg_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Contact Message",
)
async def delete_contact_message(msg_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ContactMessage).where(ContactMessage.id == msg_id))
    msg = result.scalars().first()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Contact Message ID {msg_id} not found.",
        )

    await db.delete(msg)
    await db.commit()
    return {"success": True, "message": f"Contact Message ID {msg_id} deleted successfully."}


# --- BLOG POSTS ENDPOINTS ---

@router.get(
    "/blog",
    response_model=List[BlogPostItem],
    summary="Get List of All Blog Posts",
)
async def get_admin_blog_posts(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(BlogPost).order_by(BlogPost.id.desc()))
        posts = result.scalars().all()
        return [
            BlogPostItem(
                id=p.id,
                title=p.title,
                slug=p.slug,
                author=p.author,
                category=p.category,
                image=p.image or "/images/about-experience.png",
                excerpt=p.excerpt,
                content=p.content,
                comments_count=p.comments_count,
                published_date=p.published_date,
                is_published=p.is_published,
                created_at=p.created_at.isoformat() if p.created_at else "",
            )
            for p in posts
        ]
    except Exception as e:
        logger.warning(f"Error querying blog posts from PostgreSQL DB: {e}")
    return INITIAL_BLOG_POSTS


@router.get(
    "/blog/{slug}",
    response_model=BlogPostItem,
    summary="Get Blog Post Details by URL Slug",
)
async def get_blog_post_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BlogPost).where(BlogPost.slug == slug.strip()))
    post = result.scalars().first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Blog article with slug '{slug}' not found.",
        )
    return BlogPostItem(
        id=post.id,
        title=post.title,
        slug=post.slug,
        author=post.author,
        category=post.category,
        image=post.image or "/images/about-experience.png",
        excerpt=post.excerpt,
        content=post.content,
        comments_count=post.comments_count,
        published_date=post.published_date,
        is_published=post.is_published,
        created_at=post.created_at.isoformat() if post.created_at else "",
    )


@router.post(
    "/blog",
    response_model=BlogPostItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Blog Article",
)
async def create_blog_post(payload: CreateBlogRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    clean_title = payload.title.strip()

    if payload.slug and payload.slug.strip():
        clean_slug = re.sub(r"[^\w\s-]", "", payload.slug.strip().lower())
        clean_slug = re.sub(r"[-\s]+", "-", clean_slug)
    else:
        clean_slug = re.sub(r"[^\w\s-]", "", clean_title.lower())
        clean_slug = re.sub(r"[-\s]+", "-", clean_slug)

    existing = await db.execute(select(BlogPost).where(BlogPost.slug == clean_slug))
    if existing.scalars().first():
        clean_slug = f"{clean_slug}-{int(now.timestamp())}"

    months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    date_str = f"{months[now.month - 1]}, {now.day:02d} {now.year}"

    new_post = BlogPost(
        title=clean_title,
        slug=clean_slug,
        author=payload.author.strip() if payload.author else "Multicable BD Team",
        category=payload.category.strip() if payload.category else "Streaming Tips",
        image=payload.image or "/images/about-experience.png",
        excerpt=payload.excerpt.strip(),
        content=payload.content.strip(),
        comments_count=0,
        published_date=date_str,
        is_published=payload.is_published,
        created_at=now,
    )

    db.add(new_post)
    await db.commit()
    await db.refresh(new_post)

    return BlogPostItem(
        id=new_post.id,
        title=new_post.title,
        slug=new_post.slug,
        author=new_post.author,
        category=new_post.category,
        image=new_post.image or "/images/about-experience.png",
        excerpt=new_post.excerpt,
        content=new_post.content,
        comments_count=new_post.comments_count,
        published_date=new_post.published_date,
        is_published=new_post.is_published,
        created_at=new_post.created_at.isoformat() if new_post.created_at else "",
    )


@router.put(
    "/blog/{post_id}",
    response_model=BlogPostItem,
    summary="Update Existing Blog Article",
)
async def update_blog_post(post_id: int, payload: UpdateBlogRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BlogPost).where(BlogPost.id == post_id))
    post = result.scalars().first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Blog Post ID {post_id} not found.",
        )

    if payload.title is not None:
        post.title = payload.title.strip()
    if payload.slug is not None and payload.slug.strip():
        clean_slug = re.sub(r"[^\w\s-]", "", payload.slug.strip().lower())
        clean_slug = re.sub(r"[-\s]+", "-", clean_slug)
        post.slug = clean_slug
    if payload.author is not None:
        post.author = payload.author.strip()
    if payload.category is not None:
        post.category = payload.category.strip()
    if payload.image is not None:
        post.image = payload.image
    if payload.excerpt is not None:
        post.excerpt = payload.excerpt.strip()
    if payload.content is not None:
        post.content = payload.content.strip()
    if payload.is_published is not None:
        post.is_published = payload.is_published

    await db.commit()
    await db.refresh(post)

    return BlogPostItem(
        id=post.id,
        title=post.title,
        slug=post.slug,
        author=post.author,
        category=post.category,
        image=post.image or "/images/about-experience.png",
        excerpt=post.excerpt,
        content=post.content,
        comments_count=post.comments_count,
        published_date=post.published_date,
        is_published=post.is_published,
        created_at=post.created_at.isoformat() if post.created_at else "",
    )


@router.patch(
    "/blog/{post_id}/status",
    response_model=BlogPostItem,
    summary="Toggle Blog Post Published Status",
)
async def toggle_blog_status(post_id: int, payload: UpdateBlogStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BlogPost).where(BlogPost.id == post_id))
    post = result.scalars().first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Blog Post ID {post_id} not found.",
        )

    post.is_published = payload.is_published
    await db.commit()
    await db.refresh(post)

    return BlogPostItem(
        id=post.id,
        title=post.title,
        slug=post.slug,
        author=post.author,
        category=post.category,
        image=post.image or "/images/about-experience.png",
        excerpt=post.excerpt,
        content=post.content,
        comments_count=post.comments_count,
        published_date=post.published_date,
        is_published=post.is_published,
        created_at=post.created_at.isoformat() if post.created_at else "",
    )


@router.delete(
    "/blog/{post_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Blog Article",
)
async def delete_blog_post(post_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(BlogPost).where(BlogPost.id == post_id))
    post = result.scalars().first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Blog Post ID {post_id} not found.",
        )

    await db.delete(post)
    await db.commit()
    return {"success": True, "message": f"Blog Post ID {post_id} deleted successfully."}


# --- FAQ ENDPOINTS ---

@router.get(
    "/faq",
    response_model=List[FaqItem],
    summary="Get List of All FAQ Items",
)
async def get_admin_faqs(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(Faq).order_by(Faq.order_num.asc(), Faq.id.desc()))
        faqs = result.scalars().all()
        return [
            FaqItem(
                id=f.id,
                question=f.question,
                answer=f.answer,
                category=f.category,
                order_num=f.order_num,
                is_active=f.is_active,
                created_at=f.created_at.isoformat() if f.created_at else "",
            )
            for f in faqs
        ]
    except Exception as e:
        logger.warning(f"Error querying FAQs from PostgreSQL DB: {e}")
    return INITIAL_FAQS


@router.post(
    "/faq",
    response_model=FaqItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New FAQ Item",
)
async def create_faq_item(payload: CreateFaqRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_faq = Faq(
        question=payload.question.strip(),
        answer=payload.answer.strip(),
        category=payload.category.strip() if payload.category else "General",
        order_num=payload.order_num or 0,
        is_active=payload.is_active,
        created_at=now,
    )
    db.add(new_faq)
    await db.commit()
    await db.refresh(new_faq)

    return FaqItem(
        id=new_faq.id,
        question=new_faq.question,
        answer=new_faq.answer,
        category=new_faq.category,
        order_num=new_faq.order_num,
        is_active=new_faq.is_active,
        created_at=new_faq.created_at.isoformat() if new_faq.created_at else "",
    )


@router.put(
    "/faq/{faq_id}",
    response_model=FaqItem,
    summary="Update Existing FAQ Item Details",
)
async def update_faq_item(faq_id: int, payload: UpdateFaqRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Faq).where(Faq.id == faq_id))
    faq = result.scalars().first()
    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"FAQ Item ID {faq_id} not found.",
        )

    if payload.question is not None:
        faq.question = payload.question.strip()
    if payload.answer is not None:
        faq.answer = payload.answer.strip()
    if payload.category is not None:
        faq.category = payload.category.strip()
    if payload.order_num is not None:
        faq.order_num = payload.order_num
    if payload.is_active is not None:
        faq.is_active = payload.is_active

    await db.commit()
    await db.refresh(faq)

    return FaqItem(
        id=faq.id,
        question=faq.question,
        answer=faq.answer,
        category=faq.category,
        order_num=faq.order_num,
        is_active=faq.is_active,
        created_at=faq.created_at.isoformat() if faq.created_at else "",
    )


@router.patch(
    "/faq/{faq_id}/status",
    response_model=FaqItem,
    summary="Toggle FAQ Item Active Visibility Status",
)
async def toggle_faq_status(faq_id: int, payload: UpdateFaqStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Faq).where(Faq.id == faq_id))
    faq = result.scalars().first()
    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"FAQ Item ID {faq_id} not found.",
        )

    faq.is_active = payload.is_active
    await db.commit()
    await db.refresh(faq)

    return FaqItem(
        id=faq.id,
        question=faq.question,
        answer=faq.answer,
        category=faq.category,
        order_num=faq.order_num,
        is_active=faq.is_active,
        created_at=faq.created_at.isoformat() if faq.created_at else "",
    )


@router.delete(
    "/faq/{faq_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete FAQ Item",
)
async def delete_faq_item(faq_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Faq).where(Faq.id == faq_id))
    faq = result.scalars().first()
    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"FAQ Item ID {faq_id} not found.",
        )

    await db.delete(faq)
    await db.commit()
    return {"success": True, "message": f"FAQ Item ID {faq_id} deleted successfully."}


# --- APP RELEASES ENDPOINTS ---

@router.get(
    "/apps",
    response_model=List[AppReleaseItem],
    summary="Get List of All App Download Releases",
)
async def get_admin_app_releases(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(AppRelease).order_by(AppRelease.id.desc()))
        apps = result.scalars().all()
        return [
            AppReleaseItem(
                id=a.id,
                platform=a.platform,
                version=a.version,
                download_url=a.download_url,
                downloader_code=a.downloader_code,
                file_size=a.file_size,
                notes=a.notes,
                downloads_count=a.downloads_count,
                is_active=a.is_active,
                created_at=a.created_at.isoformat() if a.created_at else "",
            )
            for a in apps
        ]
    except Exception as e:
        logger.warning(f"Error querying app releases from PostgreSQL DB: {e}")
    return INITIAL_APP_RELEASES


@router.post(
    "/apps",
    response_model=AppReleaseItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New App Download Release",
)
async def create_app_release(payload: CreateAppReleaseRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_app = AppRelease(
        platform=payload.platform.strip(),
        version=payload.version.strip(),
        download_url=payload.download_url.strip(),
        downloader_code=payload.downloader_code.strip() if payload.downloader_code else None,
        file_size=payload.file_size.strip() if payload.file_size else None,
        notes=payload.notes.strip() if payload.notes else None,
        downloads_count=0,
        is_active=payload.is_active,
        created_at=now,
    )
    db.add(new_app)
    await db.commit()
    await db.refresh(new_app)

    return AppReleaseItem(
        id=new_app.id,
        platform=new_app.platform,
        version=new_app.version,
        download_url=new_app.download_url,
        downloader_code=new_app.downloader_code,
        file_size=new_app.file_size,
        notes=new_app.notes,
        downloads_count=new_app.downloads_count,
        is_active=new_app.is_active,
        created_at=new_app.created_at.isoformat() if new_app.created_at else "",
    )


@router.put(
    "/apps/{app_id}",
    response_model=AppReleaseItem,
    summary="Update Existing App Release Details",
)
async def update_app_release(app_id: int, payload: UpdateAppReleaseRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AppRelease).where(AppRelease.id == app_id))
    app_item = result.scalars().first()
    if not app_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"App Release ID {app_id} not found.",
        )

    if payload.platform is not None:
        app_item.platform = payload.platform.strip()
    if payload.version is not None:
        app_item.version = payload.version.strip()
    if payload.download_url is not None:
        app_item.download_url = payload.download_url.strip()
    if payload.downloader_code is not None:
        app_item.downloader_code = payload.downloader_code.strip() if payload.downloader_code else None
    if payload.file_size is not None:
        app_item.file_size = payload.file_size.strip() if payload.file_size else None
    if payload.notes is not None:
        app_item.notes = payload.notes.strip() if payload.notes else None
    if payload.is_active is not None:
        app_item.is_active = payload.is_active

    await db.commit()
    await db.refresh(app_item)

    return AppReleaseItem(
        id=app_item.id,
        platform=app_item.platform,
        version=app_item.version,
        download_url=app_item.download_url,
        downloader_code=app_item.downloader_code,
        file_size=app_item.file_size,
        notes=app_item.notes,
        downloads_count=app_item.downloads_count,
        is_active=app_item.is_active,
        created_at=app_item.created_at.isoformat() if app_item.created_at else "",
    )


@router.patch(
    "/apps/{app_id}/status",
    response_model=AppReleaseItem,
    summary="Toggle App Release Active Visibility Status",
)
async def toggle_app_release_status(app_id: int, payload: UpdateAppReleaseStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AppRelease).where(AppRelease.id == app_id))
    app_item = result.scalars().first()
    if not app_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"App Release ID {app_id} not found.",
        )

    app_item.is_active = payload.is_active
    await db.commit()
    await db.refresh(app_item)

    return AppReleaseItem(
        id=app_item.id,
        platform=app_item.platform,
        version=app_item.version,
        download_url=app_item.download_url,
        downloader_code=app_item.downloader_code,
        file_size=app_item.file_size,
        notes=app_item.notes,
        downloads_count=app_item.downloads_count,
        is_active=app_item.is_active,
        created_at=app_item.created_at.isoformat() if app_item.created_at else "",
    )


@router.delete(
    "/apps/{app_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete App Download Release",
)
async def delete_app_release(app_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AppRelease).where(AppRelease.id == app_id))
    app_item = result.scalars().first()
    if not app_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"App Release ID {app_id} not found.",
        )

    await db.delete(app_item)
    await db.commit()
    return {"success": True, "message": f"App Release ID {app_id} deleted successfully."}


# --- SUPPORTED DEVICES ENDPOINTS ---

@router.get(
    "/devices",
    response_model=List[SupportedDeviceItem],
    summary="Get List of All Supported Devices",
)
async def get_admin_supported_devices(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(SupportedDevice).order_by(SupportedDevice.order_num.asc(), SupportedDevice.id.desc()))
        devices = result.scalars().all()
        return [
            SupportedDeviceItem(
                id=d.id,
                name=d.name,
                category=d.category,
                image_url=d.image_url,
                is_tbox=d.is_tbox,
                description=d.description,
                is_active=d.is_active,
                order_num=d.order_num,
                created_at=d.created_at.isoformat() if d.created_at else "",
            )
            for d in devices
        ]
    except Exception as e:
        logger.warning(f"Error querying supported devices from PostgreSQL DB: {e}")
    return INITIAL_SUPPORTED_DEVICES


@router.post(
    "/devices",
    response_model=SupportedDeviceItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Supported Device",
)
async def create_supported_device(payload: CreateDeviceRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_dev = SupportedDevice(
        name=payload.name.strip(),
        category=payload.category.strip() if payload.category else "Smart TV",
        image_url=payload.image_url.strip() if payload.image_url else None,
        is_tbox=payload.is_tbox,
        description=payload.description.strip() if payload.description else None,
        is_active=payload.is_active,
        order_num=0,
        created_at=now,
    )
    db.add(new_dev)
    await db.commit()
    await db.refresh(new_dev)

    return SupportedDeviceItem(
        id=new_dev.id,
        name=new_dev.name,
        category=new_dev.category,
        image_url=new_dev.image_url,
        is_tbox=new_dev.is_tbox,
        description=new_dev.description,
        is_active=new_dev.is_active,
        order_num=new_dev.order_num,
        created_at=new_dev.created_at.isoformat() if new_dev.created_at else "",
    )


@router.put(
    "/devices/{device_id}",
    response_model=SupportedDeviceItem,
    summary="Update Existing Supported Device Details",
)
async def update_supported_device(device_id: int, payload: UpdateDeviceRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SupportedDevice).where(SupportedDevice.id == device_id))
    dev = result.scalars().first()
    if not dev:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Device ID {device_id} not found.",
        )

    if payload.name is not None:
        dev.name = payload.name.strip()
    if payload.category is not None:
        dev.category = payload.category.strip()
    if payload.image_url is not None:
        dev.image_url = payload.image_url.strip() if payload.image_url else None
    if payload.is_tbox is not None:
        dev.is_tbox = payload.is_tbox
    if payload.description is not None:
        dev.description = payload.description.strip() if payload.description else None
    if payload.is_active is not None:
        dev.is_active = payload.is_active

    await db.commit()
    await db.refresh(dev)

    return SupportedDeviceItem(
        id=dev.id,
        name=dev.name,
        category=dev.category,
        image_url=dev.image_url,
        is_tbox=dev.is_tbox,
        description=dev.description,
        is_active=dev.is_active,
        order_num=dev.order_num,
        created_at=dev.created_at.isoformat() if dev.created_at else "",
    )


@router.patch(
    "/devices/{device_id}/status",
    response_model=SupportedDeviceItem,
    summary="Toggle Device Active Visibility Status",
)
async def toggle_device_status(device_id: int, payload: UpdateDeviceStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SupportedDevice).where(SupportedDevice.id == device_id))
    dev = result.scalars().first()
    if not dev:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Device ID {device_id} not found.",
        )

    dev.is_active = payload.is_active
    await db.commit()
    await db.refresh(dev)

    return SupportedDeviceItem(
        id=dev.id,
        name=dev.name,
        category=dev.category,
        image_url=dev.image_url,
        is_tbox=dev.is_tbox,
        description=dev.description,
        is_active=dev.is_active,
        order_num=dev.order_num,
        created_at=dev.created_at.isoformat() if dev.created_at else "",
    )


@router.delete(
    "/devices/{device_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Supported Device",
)
async def delete_supported_device(device_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SupportedDevice).where(SupportedDevice.id == device_id))
    dev = result.scalars().first()
    if not dev:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Device ID {device_id} not found.",
        )

    await db.delete(dev)
    await db.commit()
    return {"success": True, "message": f"Device ID {device_id} deleted successfully."}


# --- FILE UPLOAD ENDPOINT ---

@router.post(
    "/upload",
    summary="Upload Image File to Static Directory and Return Relative URL Path",
)
async def upload_admin_file(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file filename provided.")

    allowed_extensions = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"File extension '{ext}' is not supported. Allowed: {', '.join(allowed_extensions)}",
        )

    # Base directories for backend and website static uploads
    endpoints_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.abspath(os.path.join(endpoints_dir, "..", "..", "..", ".."))
    backend_upload_dir = os.path.join(backend_dir, "public", "images", "uploads")
    os.makedirs(backend_upload_dir, exist_ok=True)

    backend_app_upload_dir = os.path.join(backend_dir, "app", "public", "images", "uploads")
    os.makedirs(backend_app_upload_dir, exist_ok=True)

    project_root = os.path.abspath(os.path.join(backend_dir, ".."))
    website_upload_dir = os.path.join(project_root, "website", "public", "images", "uploads")
    os.makedirs(website_upload_dir, exist_ok=True)

    timestamp = int(datetime.now(timezone.utc).timestamp())
    clean_base = re.sub(r"[^\w-]", "", os.path.splitext(file.filename)[0].lower())
    clean_filename = f"{clean_base}_{timestamp}{ext}"

    target_backend_filepath = os.path.join(backend_upload_dir, clean_filename)
    target_app_filepath = os.path.join(backend_app_upload_dir, clean_filename)
    target_website_filepath = os.path.join(website_upload_dir, clean_filename)

    try:
        with open(target_backend_filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        try:
            shutil.copyfile(target_backend_filepath, target_app_filepath)
            shutil.copyfile(target_backend_filepath, target_website_filepath)
        except Exception as copy_err:
            logger.warning(f"Could not copy upload file to backup dirs: {copy_err}")
    except Exception as e:
        logger.error(f"Error saving uploaded image file: {e}")
        raise HTTPException(status_code=500, detail="Failed to save image file on server.")
    finally:
        await file.close()

    relative_url = f"/api/v1/uploads/{clean_filename}"
    return {"url": relative_url, "filename": clean_filename}


# --- XTREAM SERVER SETTINGS ENDPOINTS ---

@router.get(
    "/xtream",
    response_model=XtreamSettingsItem,
    summary="Get Saved Xtream Codes IPTV Server Settings and Credentials",
)
async def get_admin_xtream_settings(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(XtreamSetting).order_by(XtreamSetting.id.desc()))
        setting = result.scalars().first()
        if setting:
            return XtreamSettingsItem(
                server_url=setting.server_url or "",
                test_username=setting.test_username or "",
                test_password=setting.test_password or "",
                real_username=setting.real_username or "",
                real_password=setting.real_password or "",
                updated_at=setting.updated_at.isoformat() if setting.updated_at else datetime.now(timezone.utc).isoformat(),
            )
    except Exception as e:
        logger.warning(f"Error reading XtreamSetting from PostgreSQL DB: {e}")

    return INITIAL_XTREAM_SETTINGS


@router.put(
    "/xtream",
    response_model=XtreamSettingsItem,
    summary="Update Saved Xtream Codes IPTV Server Settings and Credentials",
)
async def update_admin_xtream_settings(
    payload: UpdateXtreamSettingsRequest,
    db: AsyncSession = Depends(get_db),
):
    global INITIAL_XTREAM_SETTINGS
    now = datetime.now(timezone.utc)

    clean_server = payload.server_url.strip() if payload.server_url else ""
    clean_test_u = payload.test_username.strip() if payload.test_username else ""
    clean_test_p = payload.test_password.strip() if payload.test_password else ""
    clean_real_u = payload.real_username.strip() if payload.real_username else ""
    clean_real_p = payload.real_password.strip() if payload.real_password else ""

    INITIAL_XTREAM_SETTINGS = XtreamSettingsItem(
        server_url=clean_server,
        test_username=clean_test_u,
        test_password=clean_test_p,
        real_username=clean_real_u,
        real_password=clean_real_p,
        updated_at=now.isoformat(),
    )

    try:
        result = await db.execute(select(XtreamSetting).order_by(XtreamSetting.id.desc()))
        setting = result.scalars().first()

        if setting:
            setting.server_url = clean_server
            setting.test_username = clean_test_u
            setting.test_password = clean_test_p
            setting.real_username = clean_real_u
            setting.real_password = clean_real_p
            setting.updated_at = now
        else:
            setting = XtreamSetting(
                server_url=clean_server,
                test_username=clean_test_u,
                test_password=clean_test_p,
                real_username=clean_real_u,
                real_password=clean_real_p,
                updated_at=now,
            )
            db.add(setting)

        await db.commit()
        await db.refresh(setting)

        return XtreamSettingsItem(
            server_url=setting.server_url or "",
            test_username=setting.test_username or "",
            test_password=setting.test_password or "",
            real_username=setting.real_username or "",
            real_password=setting.real_password or "",
            updated_at=setting.updated_at.isoformat() if setting.updated_at else now.isoformat(),
        )
    except Exception as e:
        logger.error(f"Error persisting XtreamSetting to PostgreSQL DB: {e}")

    return INITIAL_XTREAM_SETTINGS


# --- CONTACT INFO & SOCIAL MEDIA ENDPOINTS ---

INITIAL_CONTACT_INFO = ContactInfoItem(
    phone_1="",
    phone_2="",
    email_1="",
    email_2="",
    address="",
    facebook_url="",
    twitter_url="",
    instagram_url="",
    youtube_url="",
    whatsapp_number="",
    telegram_url="",
    linkedin_url="",
    updated_at="2026-03-01T00:00:00Z",
)


@router.get(
    "/contact-info",
    response_model=ContactInfoItem,
    summary="Get Saved Company Contact Info and Social Media Links",
)
async def get_admin_contact_info(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(ContactInfo).order_by(ContactInfo.id.desc()))
        info = result.scalars().first()
        if info:
            return ContactInfoItem(
                phone_1=info.phone_1 or "",
                phone_2=info.phone_2 or "",
                email_1=info.email_1 or "",
                email_2=info.email_2 or "",
                address=info.address or "",
                facebook_url=info.facebook_url or "",
                twitter_url=info.twitter_url or "",
                instagram_url=info.instagram_url or "",
                youtube_url=info.youtube_url or "",
                whatsapp_number=info.whatsapp_number or "",
                telegram_url=info.telegram_url or "",
                linkedin_url=info.linkedin_url or "",
                updated_at=info.updated_at.isoformat() if info.updated_at else datetime.now(timezone.utc).isoformat(),
            )
    except Exception as e:
        logger.warning(f"Error reading ContactInfo from PostgreSQL DB: {e}")

    return INITIAL_CONTACT_INFO


@router.put(
    "/contact-info",
    response_model=ContactInfoItem,
    summary="Update Company Contact Info and Social Media Links",
)
async def update_admin_contact_info(
    payload: UpdateContactInfoRequest,
    db: AsyncSession = Depends(get_db),
):
    global INITIAL_CONTACT_INFO
    now = datetime.now(timezone.utc)

    p1 = payload.phone_1.strip() if payload.phone_1 else ""
    p2 = payload.phone_2.strip() if payload.phone_2 else ""
    e1 = payload.email_1.strip() if payload.email_1 else ""
    e2 = payload.email_2.strip() if payload.email_2 else ""
    addr = payload.address.strip() if payload.address else ""

    fb = payload.facebook_url.strip() if payload.facebook_url else ""
    tw = payload.twitter_url.strip() if payload.twitter_url else ""
    ig = payload.instagram_url.strip() if payload.instagram_url else ""
    yt = payload.youtube_url.strip() if payload.youtube_url else ""
    wa = payload.whatsapp_number.strip() if payload.whatsapp_number else ""
    tg = payload.telegram_url.strip() if payload.telegram_url else ""
    li = payload.linkedin_url.strip() if payload.linkedin_url else ""

    INITIAL_CONTACT_INFO = ContactInfoItem(
        phone_1=p1,
        phone_2=p2,
        email_1=e1,
        email_2=e2,
        address=addr,
        facebook_url=fb,
        twitter_url=tw,
        instagram_url=ig,
        youtube_url=yt,
        whatsapp_number=wa,
        telegram_url=tg,
        linkedin_url=li,
        updated_at=now.isoformat(),
    )

    try:
        result = await db.execute(select(ContactInfo).order_by(ContactInfo.id.desc()))
        info = result.scalars().first()

        if info:
            info.phone_1 = p1
            info.phone_2 = p2
            info.email_1 = e1
            info.email_2 = e2
            info.address = addr
            info.facebook_url = fb
            info.twitter_url = tw
            info.instagram_url = ig
            info.youtube_url = yt
            info.whatsapp_number = wa
            info.telegram_url = tg
            info.linkedin_url = li
            info.updated_at = now
        else:
            info = ContactInfo(
                phone_1=p1,
                phone_2=p2,
                email_1=e1,
                email_2=e2,
                address=addr,
                facebook_url=fb,
                twitter_url=tw,
                instagram_url=ig,
                youtube_url=yt,
                whatsapp_number=wa,
                telegram_url=tg,
                linkedin_url=li,
                updated_at=now,
            )
            db.add(info)

        await db.commit()
        await db.refresh(info)

        return ContactInfoItem(
            phone_1=info.phone_1 or "",
            phone_2=info.phone_2 or "",
            email_1=info.email_1 or "",
            email_2=info.email_2 or "",
            address=info.address or "",
            facebook_url=info.facebook_url or "",
            twitter_url=info.twitter_url or "",
            instagram_url=info.instagram_url or "",
            youtube_url=info.youtube_url or "",
            whatsapp_number=info.whatsapp_number or "",
            telegram_url=info.telegram_url or "",
            linkedin_url=info.linkedin_url or "",
            updated_at=info.updated_at.isoformat() if info.updated_at else now.isoformat(),
        )
    except Exception as e:
        logger.error(f"Error persisting ContactInfo to PostgreSQL DB: {e}")

    return INITIAL_CONTACT_INFO


# --- HERO SLIDER MANAGEMENT ENDPOINTS ---

INITIAL_HERO_SLIDES: List[HeroSlideItem] = [
    HeroSlideItem(
        id=1,
        badge="ENTERTAINMENT IN HD",
        headline="250+ Live Channels & On-Demand Movies, Serials & Entertainment",
        description="Enjoy 250+ live TV channels and a huge library of on-demand movies, all in stunning HD. Stream your favorite shows anytime, on multiple devices, with no hidden fees and complete flexibility.",
        bg_image="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
        order_num=1,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
    HeroSlideItem(
        id=2,
        badge="SIMPLE, FLEXIBLE PLANS",
        headline="All-in-One Entertainment at an Affordable Monthly Rate",
        description="Enjoy unlimited entertainment with flexible options. Add extra devices for a low additional cost, and take advantage of special discounts and promotions.",
        bg_image="https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
        order_num=2,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
]


@router.get(
    "/hero-slides",
    response_model=List[HeroSlideItem],
    summary="Get List of All Hero Slider Slides",
)
async def get_admin_hero_slides(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(HeroSlide).order_by(HeroSlide.order_num.asc(), HeroSlide.id.desc()))
        slides = result.scalars().all()
        if slides:
            return [
                HeroSlideItem(
                    id=s.id,
                    badge=s.badge,
                    headline=s.headline,
                    description=s.description,
                    bg_image=s.bg_image,
                    order_num=s.order_num,
                    is_active=s.is_active,
                    created_at=s.created_at.isoformat() if s.created_at else "",
                )
                for s in slides
            ]
    except Exception as e:
        logger.warning(f"Error querying HeroSlide from PostgreSQL DB: {e}")

    return INITIAL_HERO_SLIDES


@router.post(
    "/hero-slides",
    response_model=HeroSlideItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Hero Slider Slide",
)
async def create_hero_slide(payload: CreateHeroSlideRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_slide = HeroSlide(
        badge=payload.badge.strip() if payload.badge else "ENTERTAINMENT IN HD",
        headline=payload.headline.strip(),
        description=payload.description.strip(),
        bg_image=payload.bg_image.strip(),
        order_num=payload.order_num if payload.order_num is not None else 0,
        is_active=payload.is_active if payload.is_active is not None else True,
        created_at=now,
    )

    try:
        db.add(new_slide)
        await db.commit()
        await db.refresh(new_slide)

        return HeroSlideItem(
            id=new_slide.id,
            badge=new_slide.badge,
            headline=new_slide.headline,
            description=new_slide.description,
            bg_image=new_slide.bg_image,
            order_num=new_slide.order_num,
            is_active=new_slide.is_active,
            created_at=new_slide.created_at.isoformat() if new_slide.created_at else now.isoformat(),
        )
    except Exception as e:
        logger.error(f"Error creating HeroSlide in PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail="Failed to create Hero Slide")


@router.put(
    "/hero-slides/{slide_id}",
    response_model=HeroSlideItem,
    summary="Update Existing Hero Slider Slide",
)
async def update_hero_slide(
    slide_id: int,
    payload: UpdateHeroSlideRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(HeroSlide).where(HeroSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"Hero Slide ID {slide_id} not found.")

    if payload.badge is not None:
        slide.badge = payload.badge.strip()
    if payload.headline is not None:
        slide.headline = payload.headline.strip()
    if payload.description is not None:
        slide.description = payload.description.strip()
    if payload.bg_image is not None:
        slide.bg_image = payload.bg_image.strip()
    if payload.order_num is not None:
        slide.order_num = payload.order_num
    if payload.is_active is not None:
        slide.is_active = payload.is_active

    await db.commit()
    await db.refresh(slide)

    return HeroSlideItem(
        id=slide.id,
        badge=slide.badge,
        headline=slide.headline,
        description=slide.description,
        bg_image=slide.bg_image,
        order_num=slide.order_num,
        is_active=slide.is_active,
        created_at=slide.created_at.isoformat() if slide.created_at else "",
    )


@router.patch(
    "/hero-slides/{slide_id}/status",
    response_model=HeroSlideItem,
    summary="Toggle Hero Slide Published Status",
)
async def toggle_hero_slide_status(
    slide_id: int,
    payload: UpdateHeroSlideStatusRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(HeroSlide).where(HeroSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"Hero Slide ID {slide_id} not found.")

    slide.is_active = payload.is_active
    await db.commit()
    await db.refresh(slide)

    return HeroSlideItem(
        id=slide.id,
        badge=slide.badge,
        headline=slide.headline,
        description=slide.description,
        bg_image=slide.bg_image,
        order_num=slide.order_num,
        is_active=slide.is_active,
        created_at=slide.created_at.isoformat() if slide.created_at else "",
    )


@router.delete(
    "/hero-slides/{slide_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Hero Slide",
)
async def delete_hero_slide(slide_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(HeroSlide).where(HeroSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"Hero Slide ID {slide_id} not found.")

    await db.delete(slide)
    await db.commit()
    return {"success": True, "message": f"Hero Slide ID {slide_id} deleted successfully."}


# --- ABOUT PAGE CONTENT MANAGEMENT ENDPOINTS ---

INITIAL_ABOUT_PAGE_CONTENT = AboutPageContentItem(
    hero_title="About Us",
    hero_bg_image="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
    story_badge="ABOUT US",
    story_title="We Listen & Work Together for a Great Experience",
    story_p1="At Multicable BD, we believe in creating an exceptional entertainment experience by understanding your needs and delivering reliable, high-quality streaming. Our goal is to make your viewing experience seamless, enjoyable, and convenient—whether at home or on the go.",
    story_p2="Our mission goes beyond just delivering entertainment—we strive to connect people with what they love while maintaining quality, reliability, and innovation. With Multicable BD, every moment of streaming is designed to keep you engaged, informed, and entertained.",
    story_features_json='["250+ Live Channels", "Multi-Device Sync", "4K Ultra HD Streaming", "7-Day Catch-up DVR", "Zero Contracts & Hidden Fees", "24/7 VIP Assistance"]',
    story_image_1="/images/about-experience.png",
    story_image_2="/images/blog-couple.png",
    story_price_label="From $39.99 / month",
    stats_json='[{"label": "HAPPY ACTIVE STREAMERS", "value": "10,000+", "icon": "👥"}, {"label": "PREMIUM LIVE CHANNELS", "value": "250+", "icon": "📺"}, {"label": "FIBRE UPTIME GUARANTEE", "value": "99.9%", "icon": "⚡"}, {"label": "CUSTOMER SUPPORT RATING", "value": "4.9/5", "icon": "⭐"}]',
    pillars_badge="OUR PILLARS",
    pillars_title="Built On Quality & Trust",
    pillars_subtitle="Discover the core technology and customer-first values that power Multicable BD.",
    pillars_json='[{"icon": "⚡", "title": "Buffer-Free Fibre Core", "description": "Engineered on ultra-low latency edge CDN servers to deliver seamless live sports and 4K streams with zero buffering."}, {"icon": "💎", "title": "Zero Hidden Fees", "description": "Honest, transparent monthly pricing with flexible cancel-anytime freedom. What you see is exactly what you pay."}, {"icon": "📱", "title": "Multi-Device Sync", "description": "Enjoy simultaneous playback across Smart TVs, Android TV, FireStick, Apple TV, iOS, and Android smartphones."}, {"icon": "🛡️", "title": "24/7 VIP Assistance", "description": "Our dedicated customer experience team is available round-the-clock via phone, live email, and instant WhatsApp support."}]',
    vod_badge="FROM THE LIBRARY",
    vod_title="Watch unlimited movies and series anytime with our Video on Demand service.",
    vod_bg_image="https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
    vod_button_text="Let's get started",
    testimonials_json='[{"quote": "Multicable BD has completely changed our family TV routine! Switching from cable saved us over $100 every month, and the 4K picture clarity during live Bengali sports matches is unbelievable.", "name": "Tariqul Islam", "location": "New York, USA", "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80", "rating": 5}, {"quote": "The channel availability is insane—over 250 channels with zero buffering! The setup took less than 2 minutes on my FireStick, and their support team is extremely helpful.", "name": "Sultana Razia", "location": "London, UK", "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80", "rating": 5}, {"quote": "Having 4 simultaneous logins on the Family Platinum plan means my kids watch cartoons while I catch live news in HD. Best streaming service on the market!", "name": "Mahmud Hasan", "location": "Dhaka, Bangladesh", "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", "rating": 5}]',
    updated_at="2026-03-01T00:00:00Z",
)


@router.get(
    "/about-content",
    response_model=AboutPageContentItem,
    summary="Get Saved About Us Page Content",
)
async def get_admin_about_content(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(AboutPageContent).order_by(AboutPageContent.id.desc()))
        item = result.scalars().first()
        if item:
            return AboutPageContentItem(
                hero_title=item.hero_title or "About Us",
                hero_bg_image=item.hero_bg_image or INITIAL_ABOUT_PAGE_CONTENT.hero_bg_image,
                story_badge=item.story_badge or "ABOUT US",
                story_title=item.story_title or "",
                story_p1=item.story_p1 or "",
                story_p2=item.story_p2 or "",
                story_features_json=item.story_features_json or "[]",
                story_image_1=item.story_image_1 or "/images/about-experience.png",
                story_image_2=item.story_image_2 or "/images/blog-couple.png",
                story_price_label=item.story_price_label or "From $39.99 / month",
                stats_json=item.stats_json or "[]",
                pillars_badge=item.pillars_badge or "OUR PILLARS",
                pillars_title=item.pillars_title or "",
                pillars_subtitle=item.pillars_subtitle or "",
                pillars_json=item.pillars_json or "[]",
                vod_badge=item.vod_badge or "FROM THE LIBRARY",
                vod_title=item.vod_title or "",
                vod_bg_image=item.vod_bg_image or INITIAL_ABOUT_PAGE_CONTENT.vod_bg_image,
                vod_button_text=item.vod_button_text or "Let's get started",
                testimonials_json=item.testimonials_json or "[]",
                updated_at=item.updated_at.isoformat() if item.updated_at else datetime.now(timezone.utc).isoformat(),
            )
    except Exception as e:
        logger.warning(f"Error querying AboutPageContent from PostgreSQL DB: {e}")

    return INITIAL_ABOUT_PAGE_CONTENT


@router.put(
    "/about-content",
    response_model=AboutPageContentItem,
    summary="Update About Us Page Content",
)
async def update_admin_about_content(
    payload: UpdateAboutPageContentRequest,
    db: AsyncSession = Depends(get_db),
):
    global INITIAL_ABOUT_PAGE_CONTENT
    now = datetime.now(timezone.utc)

    try:
        result = await db.execute(select(AboutPageContent).order_by(AboutPageContent.id.desc()))
        item = result.scalars().first()

        if not item:
            item = AboutPageContent(
                hero_title=payload.hero_title or "About Us",
                hero_bg_image=payload.hero_bg_image or INITIAL_ABOUT_PAGE_CONTENT.hero_bg_image,
                story_badge=payload.story_badge or "ABOUT US",
                story_title=payload.story_title or "",
                story_p1=payload.story_p1 or "",
                story_p2=payload.story_p2 or "",
                story_features_json=payload.story_features_json or "[]",
                story_image_1=payload.story_image_1 or "/images/about-experience.png",
                story_image_2=payload.story_image_2 or "/images/blog-couple.png",
                story_price_label=payload.story_price_label or "From $39.99 / month",
                stats_json=payload.stats_json or "[]",
                pillars_badge=payload.pillars_badge or "OUR PILLARS",
                pillars_title=payload.pillars_title or "",
                pillars_subtitle=payload.pillars_subtitle or "",
                pillars_json=payload.pillars_json or "[]",
                vod_badge=payload.vod_badge or "FROM THE LIBRARY",
                vod_title=payload.vod_title or "",
                vod_bg_image=payload.vod_bg_image or INITIAL_ABOUT_PAGE_CONTENT.vod_bg_image,
                vod_button_text=payload.vod_button_text or "Let's get started",
                testimonials_json=payload.testimonials_json or "[]",
                updated_at=now,
            )
            db.add(item)
        else:
            if payload.hero_title is not None: item.hero_title = payload.hero_title
            if payload.hero_bg_image is not None: item.hero_bg_image = payload.hero_bg_image
            if payload.story_badge is not None: item.story_badge = payload.story_badge
            if payload.story_title is not None: item.story_title = payload.story_title
            if payload.story_p1 is not None: item.story_p1 = payload.story_p1
            if payload.story_p2 is not None: item.story_p2 = payload.story_p2
            if payload.story_features_json is not None: item.story_features_json = payload.story_features_json
            if payload.story_image_1 is not None: item.story_image_1 = payload.story_image_1
            if payload.story_image_2 is not None: item.story_image_2 = payload.story_image_2
            if payload.story_price_label is not None: item.story_price_label = payload.story_price_label
            if payload.stats_json is not None: item.stats_json = payload.stats_json
            if payload.pillars_badge is not None: item.pillars_badge = payload.pillars_badge
            if payload.pillars_title is not None: item.pillars_title = payload.pillars_title
            if payload.pillars_subtitle is not None: item.pillars_subtitle = payload.pillars_subtitle
            if payload.pillars_json is not None: item.pillars_json = payload.pillars_json
            if payload.vod_badge is not None: item.vod_badge = payload.vod_badge
            if payload.vod_title is not None: item.vod_title = payload.vod_title
            if payload.vod_bg_image is not None: item.vod_bg_image = payload.vod_bg_image
            if payload.vod_button_text is not None: item.vod_button_text = payload.vod_button_text
            if payload.testimonials_json is not None: item.testimonials_json = payload.testimonials_json
            item.updated_at = now

        await db.commit()
        await db.refresh(item)

        updated_item = AboutPageContentItem(
            hero_title=item.hero_title,
            hero_bg_image=item.hero_bg_image,
            story_badge=item.story_badge,
            story_title=item.story_title,
            story_p1=item.story_p1,
            story_p2=item.story_p2,
            story_features_json=item.story_features_json,
            story_image_1=item.story_image_1,
            story_image_2=item.story_image_2,
            story_price_label=item.story_price_label,
            stats_json=item.stats_json,
            pillars_badge=item.pillars_badge,
            pillars_title=item.pillars_title,
            pillars_subtitle=item.pillars_subtitle,
            pillars_json=item.pillars_json,
            vod_badge=item.vod_badge,
            vod_title=item.vod_title,
            vod_bg_image=item.vod_bg_image,
            vod_button_text=item.vod_button_text,
            testimonials_json=item.testimonials_json,
            updated_at=item.updated_at.isoformat() if item.updated_at else now.isoformat(),
        )
        INITIAL_ABOUT_PAGE_CONTENT = updated_item
        return updated_item
    except Exception as e:
        logger.error(f"Error persisting AboutPageContent to PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail="Failed to update About Page Content")


# --- TV APP CAROUSEL SLIDER ENDPOINTS ---

INITIAL_TV_APP_SLIDES: List[TvAppSlideItem] = [
    TvAppSlideItem(
        id=1,
        title="Featured Banner 1",
        image_url="https://i.postimg.cc/qJxpHDPJ/nwh.jpg?dl=1",
        target_type="category",
        target_value="Live TV",
        order_num=1,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
    TvAppSlideItem(
        id=2,
        title="Featured Banner 2",
        image_url="https://i.postimg.cc/GcYcqmzZ/Artboard-2.jpg?dl=1",
        target_type="vod",
        target_value="movies",
        order_num=2,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
    TvAppSlideItem(
        id=3,
        title="Featured Banner 3",
        image_url="https://i.postimg.cc/YrHtVBsH/Artboard-3.jpg?dl=1",
        target_type="vod",
        target_value="series",
        order_num=3,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
    TvAppSlideItem(
        id=4,
        title="Featured Banner 4",
        image_url="https://i.postimg.cc/hDBKwR5q/Artboard-5.jpg?dl=1",
        target_type="category",
        target_value="Sports",
        order_num=4,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
    TvAppSlideItem(
        id=5,
        title="Featured Banner 5",
        image_url="https://i.postimg.cc/tqj9fGmK/Frm.jpg?dl=1",
        target_type="category",
        target_value="Entertainment",
        order_num=5,
        is_active=True,
        created_at="2026-03-01T00:00:00Z",
    ),
]


@router.get(
    "/tv-slides",
    response_model=List[TvAppSlideItem],
    summary="Get List of All Android TV App Carousel Banners",
)
async def get_admin_tv_slides(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(TvAppSlide).order_by(TvAppSlide.order_num.asc(), TvAppSlide.id.desc()))
        slides = result.scalars().all()
        if not slides or len(slides) <= 1:
            await db.execute(text("DELETE FROM tv_app_slides;"))
            for s in INITIAL_TV_APP_SLIDES:
                db_slide = TvAppSlide(
                    title=s.title,
                    image_url=s.image_url,
                    target_type=s.target_type,
                    target_value=s.target_value,
                    order_num=s.order_num,
                    is_active=s.is_active,
                )
                db.add(db_slide)
            await db.commit()
            result = await db.execute(select(TvAppSlide).order_by(TvAppSlide.order_num.asc(), TvAppSlide.id.desc()))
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
        logger.warning(f"Error querying TvAppSlide from PostgreSQL DB: {e}")

    return INITIAL_TV_APP_SLIDES


@router.post(
    "/tv-slides",
    response_model=TvAppSlideItem,
    status_code=status.HTTP_201_CREATED,
    summary="Create a New Android TV App Banner Slide",
)
async def create_tv_slide(payload: CreateTvAppSlideRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_slide = TvAppSlide(
        title=payload.title.strip(),
        image_url=payload.image_url.strip(),
        target_type=payload.target_type.strip() if payload.target_type else "category",
        target_value=payload.target_value.strip() if payload.target_value else "",
        order_num=payload.order_num if payload.order_num is not None else 0,
        is_active=payload.is_active if payload.is_active is not None else True,
        created_at=now,
    )

    try:
        db.add(new_slide)
        await db.commit()
        await db.refresh(new_slide)
    except Exception as e:
        logger.warning(f"Initial TvAppSlide commit failed ({e}), syncing PostgreSQL sequence and retrying...")
        await db.rollback()
        try:
            await db.execute(text("SELECT setval('tv_app_slides_id_seq', (SELECT COALESCE(MAX(id), 0) FROM tv_app_slides));"))
            await db.commit()
        except Exception as seq_err:
            logger.warning(f"Could not reset sequence: {seq_err}")

        # Retry creation with synced sequence
        new_slide = TvAppSlide(
            title=payload.title.strip(),
            image_url=payload.image_url.strip(),
            target_type=payload.target_type.strip() if payload.target_type else "category",
            target_value=payload.target_value.strip() if payload.target_value else "",
            order_num=payload.order_num if payload.order_num is not None else 0,
            is_active=payload.is_active if payload.is_active is not None else True,
            created_at=now,
        )
        db.add(new_slide)
        await db.commit()
        await db.refresh(new_slide)

    return TvAppSlideItem(
        id=new_slide.id,
        title=new_slide.title,
        image_url=new_slide.image_url,
        target_type=new_slide.target_type,
        target_value=new_slide.target_value,
        order_num=new_slide.order_num,
        is_active=new_slide.is_active,
        created_at=new_slide.created_at.isoformat() if new_slide.created_at else now.isoformat(),
    )


@router.put(
    "/tv-slides/{slide_id}",
    response_model=TvAppSlideItem,
    summary="Update Existing Android TV App Banner Slide",
)
async def update_tv_slide(
    slide_id: int,
    payload: UpdateTvAppSlideRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(TvAppSlide).where(TvAppSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"TV App Slide ID {slide_id} not found.")

    if payload.title is not None:
        slide.title = payload.title.strip()
    if payload.image_url is not None:
        slide.image_url = payload.image_url.strip()
    if payload.target_type is not None:
        slide.target_type = payload.target_type.strip()
    if payload.target_value is not None:
        slide.target_value = payload.target_value.strip()
    if payload.order_num is not None:
        slide.order_num = payload.order_num
    if payload.is_active is not None:
        slide.is_active = payload.is_active

    await db.commit()
    await db.refresh(slide)

    return TvAppSlideItem(
        id=slide.id,
        title=slide.title,
        image_url=slide.image_url,
        target_type=slide.target_type,
        target_value=slide.target_value,
        order_num=slide.order_num,
        is_active=slide.is_active,
        created_at=slide.created_at.isoformat() if slide.created_at else "",
    )


@router.patch(
    "/tv-slides/{slide_id}/status",
    response_model=TvAppSlideItem,
    summary="Toggle Android TV App Banner Slide Published Status",
)
async def toggle_tv_slide_status(
    slide_id: int,
    payload: UpdateTvAppSlideStatusRequest,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(TvAppSlide).where(TvAppSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"TV App Slide ID {slide_id} not found.")

    slide.is_active = payload.is_active
    await db.commit()
    await db.refresh(slide)

    return TvAppSlideItem(
        id=slide.id,
        title=slide.title,
        image_url=slide.image_url,
        target_type=slide.target_type,
        target_value=slide.target_value,
        order_num=slide.order_num,
        is_active=slide.is_active,
        created_at=slide.created_at.isoformat() if slide.created_at else "",
    )


@router.delete(
    "/tv-slides/{slide_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete Android TV App Banner Slide",
)
async def delete_tv_slide(slide_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TvAppSlide).where(TvAppSlide.id == slide_id))
    slide = result.scalars().first()
    if not slide:
        raise HTTPException(status_code=404, detail=f"TV App Slide ID {slide_id} not found.")

    await db.delete(slide)
    await db.commit()
    return {"success": True, "message": f"TV App Slide ID {slide_id} deleted successfully."}


# --- TERMS & CONDITIONS CLAUSES ENDPOINTS ---

INITIAL_TERMS_CLAUSES: List[TermsClauseItem] = [
    TermsClauseItem(id=1, section_num=1, title="Service Overview", content="Multicable BD provides Live TV streaming services intended for personal entertainment use only.", is_alert=True, order_num=1, is_active=True, created_at="2026-03-01T00:00:00Z"),
    TermsClauseItem(id=2, section_num=2, title="Subscription & Activation", content="Service is activated after successful payment. Subscription duration starts immediately after activation. Prices may change at any time without prior notice.", is_alert=False, order_num=2, is_active=True, created_at="2026-03-01T00:00:00Z"),
    TermsClauseItem(id=3, section_num=3, title="Free Trial", content="We may offer a limited trial period. Once a paid subscription is activated, no refund will be provided.", is_alert=False, order_num=3, is_active=True, created_at="2026-03-01T00:00:00Z"),
    TermsClauseItem(id=4, section_num=4, title="Refund Policy", content="All sales are final. No refunds will be issued after activation unless service was not delivered at all or technical failure occurred from our side.", is_alert=True, order_num=4, is_active=True, created_at="2026-03-01T00:00:00Z"),
    TermsClauseItem(id=5, section_num=5, title="Account Usage Policy", content="Each subscription is limited to the allowed number of devices. Account sharing is strictly prohibited. Multiple IP access may result in suspension.", is_alert=False, order_num=5, is_active=True, created_at="2026-03-01T00:00:00Z"),
]

INITIAL_PRIVACY_CLAUSES: List[PrivacyClauseItem] = [
    PrivacyClauseItem(id=1, section_num=1, title="Information We Collect", content="When you use our service, we may collect name, phone number, email address, billing/payment info, IP address, device details, and support communication data.", order_num=1, is_active=True, created_at="2026-03-01T00:00:00Z"),
    PrivacyClauseItem(id=2, section_num=2, title="How We Use Information", content="Your information is used to provide and maintain our Live TV services, process transactions, improve service performance, and send important updates.", order_num=2, is_active=True, created_at="2026-03-01T00:00:00Z"),
    PrivacyClauseItem(id=3, section_num=3, title="Data Protection", content="We take reasonable technical and organizational measures to protect your data. However, no system is completely secure.", order_num=3, is_active=True, created_at="2026-03-01T00:00:00Z"),
    PrivacyClauseItem(id=4, section_num=4, title="Sharing of Information", content="We do not sell or trade your personal data. We may share data with payment processors, hosting providers, and legal authorities when required.", order_num=4, is_active=True, created_at="2026-03-01T00:00:00Z"),
]


@router.get("/terms", response_model=List[TermsClauseItem], summary="Get List of All Terms & Conditions Clauses")
async def get_admin_terms_clauses(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(TermsClause).order_by(TermsClause.order_num.asc(), TermsClause.section_num.asc(), TermsClause.id.asc()))
        clauses = result.scalars().all()
        if clauses:
            return [
                TermsClauseItem(
                    id=c.id,
                    section_num=c.section_num,
                    title=c.title,
                    content=c.content,
                    is_alert=c.is_alert,
                    order_num=c.order_num,
                    is_active=c.is_active,
                    created_at=c.created_at.isoformat() if c.created_at else "",
                )
                for c in clauses
            ]
    except Exception as e:
        logger.warning(f"Error querying TermsClause from PostgreSQL: {e}")

    return INITIAL_TERMS_CLAUSES


@router.post("/terms", response_model=TermsClauseItem, status_code=status.HTTP_201_CREATED, summary="Create a Terms & Conditions Clause")
async def create_terms_clause(payload: CreateTermsClauseRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_clause = TermsClause(
        section_num=payload.section_num or 1,
        title=payload.title.strip(),
        content=payload.content.strip(),
        is_alert=payload.is_alert if payload.is_alert is not None else False,
        order_num=payload.order_num if payload.order_num is not None else 0,
        is_active=payload.is_active if payload.is_active is not None else True,
        created_at=now,
    )
    db.add(new_clause)
    await db.commit()
    await db.refresh(new_clause)
    return TermsClauseItem(
        id=new_clause.id,
        section_num=new_clause.section_num,
        title=new_clause.title,
        content=new_clause.content,
        is_alert=new_clause.is_alert,
        order_num=new_clause.order_num,
        is_active=new_clause.is_active,
        created_at=new_clause.created_at.isoformat() if new_clause.created_at else now.isoformat(),
    )


@router.put("/terms/{clause_id}", response_model=TermsClauseItem, summary="Update Existing Terms Clause")
async def update_terms_clause(clause_id: int, payload: UpdateTermsClauseRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TermsClause).where(TermsClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Terms Clause ID {clause_id} not found.")

    if payload.section_num is not None: clause.section_num = payload.section_num
    if payload.title is not None: clause.title = payload.title.strip()
    if payload.content is not None: clause.content = payload.content.strip()
    if payload.is_alert is not None: clause.is_alert = payload.is_alert
    if payload.order_num is not None: clause.order_num = payload.order_num
    if payload.is_active is not None: clause.is_active = payload.is_active

    await db.commit()
    await db.refresh(clause)
    return TermsClauseItem(
        id=clause.id,
        section_num=clause.section_num,
        title=clause.title,
        content=clause.content,
        is_alert=clause.is_alert,
        order_num=clause.order_num,
        is_active=clause.is_active,
        created_at=clause.created_at.isoformat() if clause.created_at else "",
    )


@router.patch("/terms/{clause_id}/status", response_model=TermsClauseItem, summary="Toggle Terms Clause Status")
async def toggle_terms_clause_status(clause_id: int, payload: UpdateTermsClauseStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TermsClause).where(TermsClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Terms Clause ID {clause_id} not found.")

    clause.is_active = payload.is_active
    await db.commit()
    await db.refresh(clause)
    return TermsClauseItem(
        id=clause.id,
        section_num=clause.section_num,
        title=clause.title,
        content=clause.content,
        is_alert=clause.is_alert,
        order_num=clause.order_num,
        is_active=clause.is_active,
        created_at=clause.created_at.isoformat() if clause.created_at else "",
    )


@router.delete("/terms/{clause_id}", status_code=status.HTTP_200_OK, summary="Delete Terms Clause")
async def delete_terms_clause(clause_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TermsClause).where(TermsClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Terms Clause ID {clause_id} not found.")

    await db.delete(clause)
    await db.commit()
    return {"success": True, "message": f"Terms Clause ID {clause_id} deleted."}


@router.get("/privacy", response_model=List[PrivacyClauseItem], summary="Get List of All Privacy Policy Clauses")
async def get_admin_privacy_clauses(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(PrivacyClause).order_by(PrivacyClause.order_num.asc(), PrivacyClause.section_num.asc(), PrivacyClause.id.asc()))
        clauses = result.scalars().all()
        if clauses:
            return [
                PrivacyClauseItem(
                    id=c.id,
                    section_num=c.section_num,
                    title=c.title,
                    content=c.content,
                    order_num=c.order_num,
                    is_active=c.is_active,
                    created_at=c.created_at.isoformat() if c.created_at else "",
                )
                for c in clauses
            ]
    except Exception as e:
        logger.warning(f"Error querying PrivacyClause from PostgreSQL: {e}")

    return INITIAL_PRIVACY_CLAUSES


@router.post("/privacy", response_model=PrivacyClauseItem, status_code=status.HTTP_201_CREATED, summary="Create a Privacy Policy Clause")
async def create_privacy_clause(payload: CreatePrivacyClauseRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_clause = PrivacyClause(
        section_num=payload.section_num or 1,
        title=payload.title.strip(),
        content=payload.content.strip(),
        order_num=payload.order_num if payload.order_num is not None else 0,
        is_active=payload.is_active if payload.is_active is not None else True,
        created_at=now,
    )
    db.add(new_clause)
    await db.commit()
    await db.refresh(new_clause)
    return PrivacyClauseItem(
        id=new_clause.id,
        section_num=new_clause.section_num,
        title=new_clause.title,
        content=new_clause.content,
        order_num=new_clause.order_num,
        is_active=new_clause.is_active,
        created_at=new_clause.created_at.isoformat() if new_clause.created_at else now.isoformat(),
    )


@router.put("/privacy/{clause_id}", response_model=PrivacyClauseItem, summary="Update Existing Privacy Clause")
async def update_privacy_clause(clause_id: int, payload: UpdatePrivacyClauseRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PrivacyClause).where(PrivacyClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Privacy Clause ID {clause_id} not found.")

    if payload.section_num is not None: clause.section_num = payload.section_num
    if payload.title is not None: clause.title = payload.title.strip()
    if payload.content is not None: clause.content = payload.content.strip()
    if payload.order_num is not None: clause.order_num = payload.order_num
    if payload.is_active is not None: clause.is_active = payload.is_active

    await db.commit()
    await db.refresh(clause)
    return PrivacyClauseItem(
        id=clause.id,
        section_num=clause.section_num,
        title=clause.title,
        content=clause.content,
        order_num=clause.order_num,
        is_active=clause.is_active,
        created_at=clause.created_at.isoformat() if clause.created_at else "",
    )


@router.patch("/privacy/{clause_id}/status", response_model=PrivacyClauseItem, summary="Toggle Privacy Clause Status")
async def toggle_privacy_clause_status(clause_id: int, payload: UpdatePrivacyClauseStatusRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PrivacyClause).where(PrivacyClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Privacy Clause ID {clause_id} not found.")

    clause.is_active = payload.is_active
    await db.commit()
    await db.refresh(clause)
    return PrivacyClauseItem(
        id=clause.id,
        section_num=clause.section_num,
        title=clause.title,
        content=clause.content,
        order_num=clause.order_num,
        is_active=clause.is_active,
        created_at=clause.created_at.isoformat() if clause.created_at else "",
    )


@router.delete("/privacy/{clause_id}", status_code=status.HTTP_200_OK, summary="Delete Privacy Clause")
async def delete_privacy_clause(clause_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PrivacyClause).where(PrivacyClause.id == clause_id))
    clause = result.scalars().first()
    if not clause:
        raise HTTPException(status_code=404, detail=f"Privacy Clause ID {clause_id} not found.")

    await db.delete(clause)
    await db.commit()
    return {"success": True, "message": f"Privacy Clause ID {clause_id} deleted."}


# --- MOVIES & SERIES PAGE CONTENT MANAGEMENT ENDPOINTS ---

INITIAL_MOVIES_PAGE_CONTENT = MoviesPageContentItem(
    hero_title="Movies & Series",
    hero_bg_image="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
    services_badge="OUR SERVICES",
    services_title="Movies & Series On Demand",
    services_cards_json='[{"title": "Movies On Demand", "description": "Access thousands of blockbuster and classic movies anytime with our on-demand streaming service."}, {"title": "TV Series On Demand", "description": "Binge-watch popular TV shows and complete seasons with pause, rewind, and resume features."}, {"title": "Kids & Family", "description": "Safe and entertaining on-demand content for kids and the whole family to enjoy together."}, {"title": "Premium On Demand", "description": "Enjoy exclusive and premium movies and series in HD and 4K quality whenever you want."}]',
    facility_badge="OUR FACILITY",
    facility_title="The Best On-Demand Experience for Movies & Series",
    facility_description="Enjoy complete freedom with our Movies & Series On Demand platform. Watch what you want, when you want, with stunning picture quality and full playback control.",
    facility_features_json='[{"title": "Unlimited On-Demand Library", "description": "Access a massive collection of movies and TV series, including new releases and all-time favorites, available anytime."}, {"title": "Full Playback Control", "description": "Pause, rewind, fast-forward, or resume watching from where you left off — total control over your viewing experience."}, {"title": "Cinema-Quality Viewing", "description": "Experience movies and series in Full HD and 4K quality for an immersive, theater-like experience at home."}]',
    facility_image="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80",
    facility_price_tag="$39.99 PER MONTH",
    vod_badge="FROM THE LIBRARY",
    vod_title="Watch unlimited movies and series anytime with our Video on Demand service.",
    vod_bg_image="https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
    vod_button_text="Let's get started",
    updated_at="2026-03-01T00:00:00Z",
)


@router.get(
    "/movies-content",
    response_model=MoviesPageContentItem,
    summary="Get Saved Movies & Series Page Content",
)
async def get_admin_movies_content(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(MoviesPageContent).order_by(MoviesPageContent.id.desc()))
        item = result.scalars().first()
        if item:
            return MoviesPageContentItem(
                hero_title=item.hero_title or "Movies & Series",
                hero_bg_image=item.hero_bg_image or INITIAL_MOVIES_PAGE_CONTENT.hero_bg_image,
                services_badge=item.services_badge or "OUR SERVICES",
                services_title=item.services_title or "",
                services_cards_json=item.services_cards_json or "[]",
                facility_badge=item.facility_badge or "OUR FACILITY",
                facility_title=item.facility_title or "",
                facility_description=item.facility_description or "",
                facility_features_json=item.facility_features_json or "[]",
                facility_image=item.facility_image or INITIAL_MOVIES_PAGE_CONTENT.facility_image,
                facility_price_tag=item.facility_price_tag or "$39.99 PER MONTH",
                vod_badge=item.vod_badge or "FROM THE LIBRARY",
                vod_title=item.vod_title or "",
                vod_bg_image=item.vod_bg_image or INITIAL_MOVIES_PAGE_CONTENT.vod_bg_image,
                vod_button_text=item.vod_button_text or "Let's get started",
                updated_at=item.updated_at.isoformat() if item.updated_at else datetime.now(timezone.utc).isoformat(),
            )
    except Exception as e:
        logger.warning(f"Error querying MoviesPageContent from PostgreSQL: {e}")

    return INITIAL_MOVIES_PAGE_CONTENT


@router.put(
    "/movies-content",
    response_model=MoviesPageContentItem,
    summary="Update Movies & Series Page Content",
)
async def update_admin_movies_content(
    payload: UpdateMoviesPageContentRequest,
    db: AsyncSession = Depends(get_db),
):
    global INITIAL_MOVIES_PAGE_CONTENT
    now = datetime.now(timezone.utc)

    try:
        result = await db.execute(select(MoviesPageContent).order_by(MoviesPageContent.id.desc()))
        item = result.scalars().first()

        if not item:
            item = MoviesPageContent(
                hero_title=payload.hero_title or "Movies & Series",
                hero_bg_image=payload.hero_bg_image or INITIAL_MOVIES_PAGE_CONTENT.hero_bg_image,
                services_badge=payload.services_badge or "OUR SERVICES",
                services_title=payload.services_title or "",
                services_cards_json=payload.services_cards_json or "[]",
                facility_badge=payload.facility_badge or "OUR FACILITY",
                facility_title=payload.facility_title or "",
                facility_description=payload.facility_description or "",
                facility_features_json=payload.facility_features_json or "[]",
                facility_image=payload.facility_image or INITIAL_MOVIES_PAGE_CONTENT.facility_image,
                facility_price_tag=payload.facility_price_tag or "$39.99 PER MONTH",
                vod_badge=payload.vod_badge or "FROM THE LIBRARY",
                vod_title=payload.vod_title or "",
                vod_bg_image=payload.vod_bg_image or INITIAL_MOVIES_PAGE_CONTENT.vod_bg_image,
                vod_button_text=payload.vod_button_text or "Let's get started",
                updated_at=now,
            )
            db.add(item)
        else:
            if payload.hero_title is not None: item.hero_title = payload.hero_title
            if payload.hero_bg_image is not None: item.hero_bg_image = payload.hero_bg_image
            if payload.services_badge is not None: item.services_badge = payload.services_badge
            if payload.services_title is not None: item.services_title = payload.services_title
            if payload.services_cards_json is not None: item.services_cards_json = payload.services_cards_json
            if payload.facility_badge is not None: item.facility_badge = payload.facility_badge
            if payload.facility_title is not None: item.facility_title = payload.facility_title
            if payload.facility_description is not None: item.facility_description = payload.facility_description
            if payload.facility_features_json is not None: item.facility_features_json = payload.facility_features_json
            if payload.facility_image is not None: item.facility_image = payload.facility_image
            if payload.facility_price_tag is not None: item.facility_price_tag = payload.facility_price_tag
            if payload.vod_badge is not None: item.vod_badge = payload.vod_badge
            if payload.vod_title is not None: item.vod_title = payload.vod_title
            if payload.vod_bg_image is not None: item.vod_bg_image = payload.vod_bg_image
            if payload.vod_button_text is not None: item.vod_button_text = payload.vod_button_text
            item.updated_at = now

        await db.commit()
        await db.refresh(item)

        updated_item = MoviesPageContentItem(
            hero_title=item.hero_title,
            hero_bg_image=item.hero_bg_image,
            services_badge=item.services_badge,
            services_title=item.services_title,
            services_cards_json=item.services_cards_json,
            facility_badge=item.facility_badge,
            facility_title=item.facility_title,
            facility_description=item.facility_description,
            facility_features_json=item.facility_features_json,
            facility_image=item.facility_image,
            facility_price_tag=item.facility_price_tag,
            vod_badge=item.vod_badge,
            vod_title=item.vod_title,
            vod_bg_image=item.vod_bg_image,
            vod_button_text=item.vod_button_text,
            updated_at=item.updated_at.isoformat() if item.updated_at else now.isoformat(),
        )
        INITIAL_MOVIES_PAGE_CONTENT = updated_item
        return updated_item
    except Exception as e:
        logger.error(f"Error persisting MoviesPageContent to PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail="Failed to update Movies Page Content")


# --- RESELLERS & CLIENTS MANAGEMENT ENDPOINTS ---

class ResellerItem(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    credits_balance: float = 0.0
    tier: str = "Gold Reseller"
    commission_rate: float = 15.0
    active_sub_clients: int = 0
    is_active: bool = True
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class CreateResellerRequest(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    credits_balance: float = 0.0
    tier: str = "Gold Reseller"
    commission_rate: float = 15.0
    is_active: bool = True


class UpdateResellerRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    credits_balance: Optional[float] = None
    tier: Optional[str] = None
    commission_rate: Optional[float] = None
    is_active: Optional[bool] = None


class TopUpCreditsRequest(BaseModel):
    amount: float
    action: str = "add"


class ResellerClientItem(BaseModel):
    id: int
    reseller_id: int
    reseller_name: str
    client_name: str
    client_email: str
    plan_name: str = "Ultimate Stream Plan"
    xtream_username: str
    max_connections: int = 1
    status: str = "Active"
    is_active: bool = True
    expires_at: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class CreateResellerClientRequest(BaseModel):
    reseller_id: int
    client_name: str
    client_email: str
    plan_name: str = "Ultimate Stream Plan"
    xtream_username: str
    max_connections: int = 1
    duration_months: int = 1


@router.get("/resellers", response_model=List[ResellerItem], summary="Get List of All Reseller Partners")
async def get_admin_resellers(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(Reseller).order_by(Reseller.id.desc()))
        resellers = result.scalars().all()
        return [
            ResellerItem(
                id=r.id,
                name=r.name,
                email=r.email,
                phone=r.phone,
                credits_balance=r.credits_balance,
                tier=r.tier,
                commission_rate=r.commission_rate,
                active_sub_clients=r.active_sub_clients,
                is_active=r.is_active,
                created_at=r.created_at.isoformat() if r.created_at else "",
            )
            for r in resellers
        ]
    except Exception as e:
        logger.warning(f"Error querying Reseller list: {e}")
        return []


@router.post("/resellers", response_model=ResellerItem, status_code=status.HTTP_201_CREATED, summary="Create a New Reseller Partner Account")
async def create_admin_reseller(payload: CreateResellerRequest, db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    new_reseller = Reseller(
        name=payload.name.strip(),
        email=payload.email.strip().lower(),
        phone=payload.phone.strip() if payload.phone else None,
        credits_balance=payload.credits_balance or 0.0,
        tier=payload.tier.strip() if payload.tier else "Gold Reseller",
        commission_rate=payload.commission_rate if payload.commission_rate is not None else 15.0,
        active_sub_clients=0,
        is_active=payload.is_active,
        created_at=now,
    )
    try:
        db.add(new_reseller)
        await db.commit()
        await db.refresh(new_reseller)
    except Exception as e:
        await db.rollback()
        try:
            await db.execute(text("SELECT setval('resellers_id_seq', (SELECT COALESCE(MAX(id), 0) FROM resellers));"))
            await db.commit()
        except Exception:
            pass
        db.add(new_reseller)
        await db.commit()
        await db.refresh(new_reseller)

    return ResellerItem(
        id=new_reseller.id,
        name=new_reseller.name,
        email=new_reseller.email,
        phone=new_reseller.phone,
        credits_balance=new_reseller.credits_balance,
        tier=new_reseller.tier,
        commission_rate=new_reseller.commission_rate,
        active_sub_clients=new_reseller.active_sub_clients,
        is_active=new_reseller.is_active,
        created_at=new_reseller.created_at.isoformat() if new_reseller.created_at else now.isoformat(),
    )


@router.put("/resellers/{reseller_id}", response_model=ResellerItem, summary="Update Reseller Partner Details")
async def update_admin_reseller(reseller_id: int, payload: UpdateResellerRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reseller).where(Reseller.id == reseller_id))
    r = result.scalars().first()
    if not r:
        raise HTTPException(status_code=404, detail=f"Reseller #{reseller_id} not found.")

    if payload.name is not None: r.name = payload.name.strip()
    if payload.email is not None: r.email = payload.email.strip().lower()
    if payload.phone is not None: r.phone = payload.phone.strip()
    if payload.credits_balance is not None: r.credits_balance = payload.credits_balance
    if payload.tier is not None: r.tier = payload.tier.strip()
    if payload.commission_rate is not None: r.commission_rate = payload.commission_rate
    if payload.is_active is not None: r.is_active = payload.is_active

    await db.commit()
    await db.refresh(r)

    return ResellerItem(
        id=r.id,
        name=r.name,
        email=r.email,
        phone=r.phone,
        credits_balance=r.credits_balance,
        tier=r.tier,
        commission_rate=r.commission_rate,
        active_sub_clients=r.active_sub_clients,
        is_active=r.is_active,
        created_at=r.created_at.isoformat() if r.created_at else "",
    )


@router.post("/resellers/{reseller_id}/credits", response_model=ResellerItem, summary="Top-Up or Deduct Reseller Credits Balance")
async def top_up_reseller_credits(reseller_id: int, payload: TopUpCreditsRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reseller).where(Reseller.id == reseller_id))
    r = result.scalars().first()
    if not r:
        raise HTTPException(status_code=404, detail=f"Reseller #{reseller_id} not found.")

    if payload.action == "deduct":
        r.credits_balance = max(0.0, r.credits_balance - payload.amount)
    else:
        r.credits_balance = r.credits_balance + payload.amount

    await db.commit()
    await db.refresh(r)

    return ResellerItem(
        id=r.id,
        name=r.name,
        email=r.email,
        phone=r.phone,
        credits_balance=r.credits_balance,
        tier=r.tier,
        commission_rate=r.commission_rate,
        active_sub_clients=r.active_sub_clients,
        is_active=r.is_active,
        created_at=r.created_at.isoformat() if r.created_at else "",
    )


@router.patch("/resellers/{reseller_id}/status", response_model=ResellerItem, summary="Toggle Reseller Partner Active Status")
async def toggle_reseller_status(reseller_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reseller).where(Reseller.id == reseller_id))
    r = result.scalars().first()
    if not r:
        raise HTTPException(status_code=404, detail=f"Reseller #{reseller_id} not found.")

    r.is_active = not r.is_active
    await db.commit()
    await db.refresh(r)

    return ResellerItem(
        id=r.id,
        name=r.name,
        email=r.email,
        phone=r.phone,
        credits_balance=r.credits_balance,
        tier=r.tier,
        commission_rate=r.commission_rate,
        active_sub_clients=r.active_sub_clients,
        is_active=r.is_active,
        created_at=r.created_at.isoformat() if r.created_at else "",
    )


@router.delete("/resellers/{reseller_id}", status_code=status.HTTP_200_OK, summary="Delete Reseller Partner Account")
async def delete_admin_reseller(reseller_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reseller).where(Reseller.id == reseller_id))
    r = result.scalars().first()
    if not r:
        raise HTTPException(status_code=404, detail=f"Reseller #{reseller_id} not found.")

    await db.delete(r)
    await db.commit()
    return {"success": True, "message": f"Reseller #{reseller_id} deleted successfully."}


@router.get("/resellers/clients", response_model=List[ResellerClientItem], summary="Get List of All Reseller Sub-Client Streaming Lines")
async def get_reseller_clients(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(select(ResellerClient).order_by(ResellerClient.id.desc()))
        clients = result.scalars().all()
        return [
            ResellerClientItem(
                id=c.id,
                reseller_id=c.reseller_id,
                reseller_name=c.reseller_name,
                client_name=c.client_name,
                client_email=c.client_email,
                plan_name=c.plan_name,
                xtream_username=c.xtream_username,
                max_connections=c.max_connections,
                status=c.status,
                is_active=c.is_active,
                expires_at=c.expires_at.isoformat() if c.expires_at else "",
                created_at=c.created_at.isoformat() if c.created_at else "",
            )
            for c in clients
        ]
    except Exception as e:
        logger.warning(f"Error querying ResellerClient list: {e}")
        return []


@router.post("/resellers/clients", response_model=ResellerClientItem, status_code=status.HTTP_201_CREATED, summary="Create Sub-Client Streaming Line under a Reseller")
async def create_reseller_client(payload: CreateResellerClientRequest, db: AsyncSession = Depends(get_db)):
    reseller_res = await db.execute(select(Reseller).where(Reseller.id == payload.reseller_id))
    r = reseller_res.scalars().first()
    reseller_name = r.name if r else f"Reseller #{payload.reseller_id}"

    now = datetime.now(timezone.utc)
    expiry = now + timedelta(days=30 * payload.duration_months)

    new_client = ResellerClient(
        reseller_id=payload.reseller_id,
        reseller_name=reseller_name,
        client_name=payload.client_name.strip(),
        client_email=payload.client_email.strip().lower(),
        plan_name=payload.plan_name.strip() if payload.plan_name else "Ultimate Stream Plan",
        xtream_username=payload.xtream_username.strip(),
        max_connections=payload.max_connections or 1,
        status="Active",
        is_active=True,
        expires_at=expiry,
        created_at=now,
    )

    try:
        db.add(new_client)
        if r:
            r.active_sub_clients = (r.active_sub_clients or 0) + 1
        await db.commit()
        await db.refresh(new_client)
    except Exception as e:
        await db.rollback()
        try:
            await db.execute(text("SELECT setval('reseller_clients_id_seq', (SELECT COALESCE(MAX(id), 0) FROM reseller_clients));"))
            await db.commit()
        except Exception:
            pass
        db.add(new_client)
        await db.commit()
        await db.refresh(new_client)

    return ResellerClientItem(
        id=new_client.id,
        reseller_id=new_client.reseller_id,
        reseller_name=new_client.reseller_name,
        client_name=new_client.client_name,
        client_email=new_client.client_email,
        plan_name=new_client.plan_name,
        xtream_username=new_client.xtream_username,
        max_connections=new_client.max_connections,
        status=new_client.status,
        is_active=new_client.is_active,
        expires_at=new_client.expires_at.isoformat() if new_client.expires_at else expiry.isoformat(),
        created_at=new_client.created_at.isoformat() if new_client.created_at else now.isoformat(),
    )
