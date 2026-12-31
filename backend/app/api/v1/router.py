from fastapi import APIRouter
from app.api.v1.endpoints import health, auth, admin, channels, payments, iptv_channels, iptv_categories, tv_slides, xtream_native

api_router = APIRouter()
api_router.include_router(xtream_native.router, tags=["Native Xtream API"])
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(tv_slides.router, tags=["TV App Slides"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Administration"])
api_router.include_router(channels.router, prefix="/channels", tags=["Channels"])
api_router.include_router(payments.router, prefix="/payments", tags=["Payments"])
api_router.include_router(iptv_channels.router, prefix="/admin", tags=["IPTV Channels"])
api_router.include_router(iptv_categories.router, prefix="/admin/iptv-categories", tags=["IPTV Categories"])

