from fastapi import APIRouter
from app.api.v1.endpoints import health, auth, admin, channels, payments

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Administration"])
api_router.include_router(channels.router, prefix="/channels", tags=["Channels"])
api_router.include_router(payments.router, prefix="/payments", tags=["Payments"])

