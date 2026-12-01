from typing import Optional, List
from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    name: str
    email: EmailStr


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserRegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None


class SocialLoginRequest(BaseModel):
    name: str
    email: EmailStr
    picture: Optional[str] = None
    provider: str = "google"


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_code: str
    new_password: str


class GenericMessageResponse(BaseModel):
    message: str
    reset_code: Optional[str] = None


class UserProfileResponse(UserBase):
    phone: Optional[str] = None
    picture: Optional[str] = None
    provider: str = "email"
    is_active: bool = True
    is_admin: bool = False
    access_token: Optional[str] = None

    class Config:
        from_attributes = True


class AuthErrorResponse(BaseModel):
    detail: str


class UserSubscriptionStatusResponse(BaseModel):
    user_id: int
    user_email: str
    user_name: str
    has_active_subscription: bool = False
    subscription_id: Optional[int] = None
    plan_id: Optional[int] = None
    plan_name: str = "No Active Subscription"
    devices_limit: int = 0
    duration_months: int = 0
    status: str = "None"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    days_remaining: int = 0
    auto_renew: bool = False
    server_max_connections: int = 0
    xtream_username: Optional[str] = None
    xtream_password: Optional[str] = None
    server_url: Optional[str] = None
    max_connections: int = 1


class UserDeviceItem(BaseModel):
    device_id: str
    device_name: str
    device_type: str = "Android TV"
    ip_address: Optional[str] = None
    last_ping_at: str = ""
    is_active: bool = True


class DeviceHeartbeatRequest(BaseModel):
    email: EmailStr
    device_id: str
    device_name: Optional[str] = "Living Room TV"
    device_type: Optional[str] = "Android TV"


class DeviceHeartbeatResponse(BaseModel):
    allowed: bool
    message: str
    active_devices_count: int = 0
    devices_limit: int = 0
    active_devices: List[UserDeviceItem] = []
