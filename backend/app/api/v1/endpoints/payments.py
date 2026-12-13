import json
import logging
import base64
import urllib.request
import urllib.parse
import asyncio
from typing import Optional
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.models import User, Plan, UserSubscription

logger = logging.getLogger("uvicorn")
router = APIRouter()


class CreatePaypalOrderRequest(BaseModel):
  amount: float
  currency: Optional[str] = "USD"
  description: Optional[str] = "Multicable BD Subscription Payment"
  customer_name: Optional[str] = ""
  customer_email: Optional[EmailStr] = None


class CapturePaypalOrderRequest(BaseModel):
  orderID: str
  customer_email: EmailStr
  customer_name: Optional[str] = ""
  plan_id: Optional[int] = 1
  duration_months: Optional[int] = 1
  billing_type: Optional[str] = "one-time"  # "one-time" or "auto-renew"
  billing_cycle: Optional[str] = "monthly"  # "monthly" or "yearly"


class ActivateFreeTrialRequest(BaseModel):
  customer_email: EmailStr
  customer_name: Optional[str] = ""
  plan_id: Optional[int] = 1


def _get_paypal_base_url() -> str:
  mode = (settings.PAYPAL_MODE or "sandbox").lower()
  if mode == "live" or mode == "production":
    return "https://api-m.paypal.com"
  return "https://api-m.sandbox.paypal.com"


import ssl

def _get_ssl_context():
  try:
    import certifi
    return ssl.create_default_context(cafile=certifi.where())
  except Exception:
    return ssl._create_unverified_context()


def _sync_get_paypal_access_token() -> str:
  base_url = _get_paypal_base_url()
  url = f"{base_url}/v1/oauth2/token"

  client_id = settings.PAYPAL_CLIENT_ID
  secret_key = settings.PAYPAL_SECRET_KEY

  auth_str = f"{client_id}:{secret_key}"
  b64_auth = base64.b64encode(auth_str.encode("utf-8")).decode("utf-8")

  data = urllib.parse.urlencode({"grant_type": "client_credentials"}).encode(
      "utf-8"
  )
  req = urllib.request.Request(
      url,
      data=data,
      headers={
          "Authorization": f"Basic {b64_auth}",
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      },
  )

  ctx = _get_ssl_context()
  last_err = None
  for attempt in range(3):
    try:
      with urllib.request.urlopen(req, context=ctx, timeout=60) as response:
        if response.status in (200, 201):
          resp_json = json.loads(response.read().decode("utf-8"))
          return resp_json.get("access_token", "")
    except Exception as e:
      last_err = e
      logger.warning(f"PayPal OAuth token attempt {attempt + 1} failed: {e}")

  raise RuntimeError(f"Failed to obtain OAuth token from PayPal API: {last_err}")


def _sync_create_paypal_order(
    access_token: str, amount: float, currency: str, description: str
) -> str:
  base_url = _get_paypal_base_url()
  url = f"{base_url}/v2/checkout/orders"

  payload = {
      "intent": "CAPTURE",
      "purchase_units": [{
          "amount": {
              "currency_code": currency.upper(),
              "value": f"{amount:.2f}",
          },
          "description": description[:127],
      }],
  }

  req = urllib.request.Request(
      url,
      data=json.dumps(payload).encode("utf-8"),
      headers={
          "Authorization": f"Bearer {access_token}",
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      },
  )

  ctx = _get_ssl_context()
  last_err = None
  for attempt in range(3):
    try:
      with urllib.request.urlopen(req, context=ctx, timeout=60) as response:
        if response.status in (200, 201):
          resp_json = json.loads(response.read().decode("utf-8"))
          return resp_json.get("id", "")
    except Exception as e:
      last_err = e
      logger.warning(f"PayPal Create Order attempt {attempt + 1} failed: {e}")

  raise RuntimeError(f"Failed to create order on PayPal API: {last_err}")


def _sync_capture_paypal_order(access_token: str, order_id: str) -> dict:
  base_url = _get_paypal_base_url()
  url = f"{base_url}/v2/checkout/orders/{order_id}/capture"

  req = urllib.request.Request(
      url,
      data=b"",
      headers={
          "Authorization": f"Bearer {access_token}",
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      },
  )

  ctx = _get_ssl_context()
  last_err = None
  for attempt in range(3):
    try:
      with urllib.request.urlopen(req, context=ctx, timeout=60) as response:
        if response.status in (200, 201):
          return json.loads(response.read().decode("utf-8"))
    except Exception as e:
      last_err = e
      logger.warning(f"PayPal Capture Order attempt {attempt + 1} failed: {e}")

  raise RuntimeError(
      f"Failed to capture order {order_id} on PayPal API: {last_err}"
  )


@router.post(
    "/paypal/create-order",
    summary="Create PayPal Checkout Order",
)
async def create_paypal_order(payload: CreatePaypalOrderRequest):
  if payload.amount <= 0:
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Order amount must be greater than 0.",
    )

  try:
    # 1. Fetch access token
    access_token = await asyncio.to_thread(_sync_get_paypal_access_token)
    if not access_token:
      raise HTTPException(
          status_code=500, detail="Could not authenticate with PayPal API."
      )

    # 2. Create PayPal order
    order_id = await asyncio.to_thread(
        _sync_create_paypal_order,
        access_token,
        payload.amount,
        payload.currency or "USD",
        payload.description or "Multicable BD Subscription",
    )

    if not order_id:
      raise HTTPException(
          status_code=500, detail="PayPal did not return an Order ID."
      )

    return {"orderID": order_id}
  except Exception as e:
    logger.error(f"Error creating PayPal order: {e}")
    raise HTTPException(status_code=500, detail=f"PayPal API Error: {str(e)}")


@router.post(
    "/paypal/capture-order",
    summary="Capture PayPal Payment & Activate PostgreSQL Subscription",
)
async def capture_paypal_order(
    payload: CapturePaypalOrderRequest,
    db: AsyncSession = Depends(get_db),
):
  if not payload.orderID:
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST, detail="orderID is required."
    )

  try:
    # 1. Fetch access token
    access_token = await asyncio.to_thread(_sync_get_paypal_access_token)
    if not access_token:
      raise HTTPException(
          status_code=500, detail="Could not authenticate with PayPal API."
      )

    # 2. Capture PayPal order
    capture_data = await asyncio.to_thread(
        _sync_capture_paypal_order, access_token, payload.orderID
    )

    order_status = capture_data.get("status", "")
    if order_status != "COMPLETED":
      raise HTTPException(
          status_code=status.HTTP_400_BAD_REQUEST,
          detail=f"PayPal payment not completed. Status: {order_status}",
      )

    # 3. Find or create user in PostgreSQL
    user_res = await db.execute(
        select(User).where(User.email == payload.customer_email.lower().strip())
    )
    user = user_res.scalars().first()

    if not user:
      user = User(
          name=payload.customer_name.strip()
          if payload.customer_name
          else "Customer",
          email=payload.customer_email.lower().strip(),
          hashed_password="[PAYPAL_CUSTOMER]",
          is_active=True,
          is_admin=False,
      )
      db.add(user)
      await db.commit()
      await db.refresh(user)

    # 4. Activate or Extend User Subscription in PostgreSQL
    plan_res = await db.execute(select(Plan).where(Plan.id == (payload.plan_id or 1)))
    plan = plan_res.scalars().first()
    trial_days = plan.trial_days if plan and plan.trial_days else 0

    now = datetime.now(timezone.utc)
    months = 12 if payload.billing_cycle == "yearly" else (payload.duration_months or (plan.duration_months if plan else 1))
    add_days = (months * 30) + trial_days
    is_auto_renew = (payload.billing_type == "auto-renew")

    # Check if user already has an active subscription
    existing_sub_res = await db.execute(
        select(UserSubscription)
        .where(UserSubscription.user_id == user.id, UserSubscription.is_active == True)
        .order_by(UserSubscription.id.desc())
    )
    existing_sub = existing_sub_res.scalars().first()

    if existing_sub:
        base_dt = existing_sub.expires_at
        if isinstance(base_dt, datetime):
            if base_dt.tzinfo is None:
                base_dt = base_dt.replace(tzinfo=timezone.utc)
            if base_dt < now:
                base_dt = now
        else:
            base_dt = now

        existing_sub.expires_at = base_dt + timedelta(days=add_days)
        existing_sub.plan_id = plan.id if plan else existing_sub.plan_id
        existing_sub.plan_name = plan.name if plan else existing_sub.plan_name
        
        new_devices = plan.devices_count if plan and plan.devices_count else 1
        existing_sub.devices_count = max(existing_sub.devices_count or 1, new_devices)
        existing_sub.max_connections = existing_sub.devices_count
        existing_sub.auto_renew = is_auto_renew
        existing_sub.is_active = True
        existing_sub.status = "Active"

        await db.commit()
        await db.refresh(existing_sub)

        logger.info(
            f"PayPal Payment Captured & Subscription #{existing_sub.id} EXTENDED for user #{user.id} ({user.email})."
        )
        return {
            "status": "COMPLETED",
            "order_id": payload.orderID,
            "subscription_id": existing_sub.id,
            "detail": "Subscription extended and device allowance updated successfully.",
        }
    else:
        xtream_username = f"user{user.id}"
        xtream_password = f"{100000 + user.id}"
        server_url = "https://apimedia.proyazan.com"
        max_connections = plan.devices_count if plan and plan.devices_count else 1

        new_sub = UserSubscription(
            user_id=user.id,
            user_name=user.name or "Customer",
            user_email=user.email,
            plan_id=payload.plan_id or 1,
            plan_name=plan.name if plan else ("Streaming Plan" if payload.billing_cycle != "yearly" else "Yearly VIP Plan"),
            devices_count=max_connections,
            price=plan.price if plan else (39.99 if payload.billing_cycle != "yearly" else 399.99),
            started_at=now,
            expires_at=now + timedelta(days=add_days),
            auto_renew=is_auto_renew,
            is_active=True,
            xtream_username=xtream_username,
            xtream_password=xtream_password,
            server_url=server_url,
            max_connections=max_connections,
            status="Active",
        )
        db.add(new_sub)
        await db.commit()
        await db.refresh(new_sub)

        logger.info(
            f"PayPal Payment Captured & Subscription #{new_sub.id} activated for user #{user.id} ({user.email})."
        )

        return {
            "status": "COMPLETED",
            "order_id": payload.orderID,
            "subscription_id": new_sub.id,
            "detail": (
                "PayPal payment completed and subscription activated in"
                " database."
            ),
        }
  except HTTPException:
    raise
  except Exception as e:
    logger.error(f"Error capturing PayPal order {payload.orderID}: {e}")
    raise HTTPException(status_code=500, detail=f"PayPal Capture Error: {str(e)}")


@router.post(
    "/free-trial/activate",
    summary="Activate Free Trial Subscription & Generate Xtream Credentials",
)
async def activate_free_trial(
    payload: ActivateFreeTrialRequest,
    db: AsyncSession = Depends(get_db),
):
  try:
    user_res = await db.execute(
        select(User).where(User.email == payload.customer_email.lower().strip())
    )
    user = user_res.scalars().first()

    if not user:
      user = User(
          name=payload.customer_name.strip() if payload.customer_name else "Customer",
          email=payload.customer_email.lower().strip(),
          hashed_password="[TRIAL_CUSTOMER]",
          is_active=True,
          is_admin=False,
      )
      db.add(user)
      await db.commit()
      await db.refresh(user)

    existing_sub_res = await db.execute(
        select(UserSubscription).where(UserSubscription.user_id == user.id)
    )
    if existing_sub_res.scalars().first():
      raise HTTPException(
          status_code=status.HTTP_400_BAD_REQUEST,
          detail="You have already claimed your free trial or have an existing subscription history.",
      )

    plan_res = await db.execute(select(Plan).where(Plan.id == (payload.plan_id or 1)))
    plan = plan_res.scalars().first()
    if not plan:
      raise HTTPException(status_code=404, detail=f"Plan ID {payload.plan_id} not found.")

    trial_days = plan.trial_days if plan.trial_days else 7

    now = datetime.now(timezone.utc)
    end_dt = now + timedelta(days=trial_days)

    xtream_username = f"user{user.id}"
    xtream_password = f"{100000 + user.id}"
    server_url = "https://apimedia.proyazan.com"
    max_connections = plan.devices_count or 1

    new_sub = UserSubscription(
        user_id=user.id,
        user_name=user.name or "Customer",
        user_email=user.email,
        plan_id=plan.id,
        plan_name=plan.name,
        devices_count=max_connections,
        price=0.0,
        started_at=now,
        expires_at=end_dt,
        auto_renew=True,
        is_active=True,
        xtream_username=xtream_username,
        xtream_password=xtream_password,
        server_url=server_url,
        max_connections=max_connections,
    )
    db.add(new_sub)
    await db.commit()
    await db.refresh(new_sub)

    try:
      from app.core.email import send_welcome_email
      await send_welcome_email(
          recipient_email=user.email,
          user_name=user.name or "Customer",
          plan_name=plan.name,
          plan_price=plan.price,
          plan_devices=max_connections,
          plan_desc=plan.description
      )
    except Exception as email_err:
      logger.warning(f"Failed to send trial welcome email: {email_err}")

    logger.info(f"Free trial subscription #{new_sub.id} activated for user #{user.id} ({user.email}).")

    return {
        "success": True,
        "subscription_id": new_sub.id,
        "message": f"{trial_days}-Day Free Trial activated successfully!",
        "xtream_username": xtream_username,
        "server_url": server_url
    }
  except HTTPException:
    raise
  except Exception as e:
    logger.error(f"Error activating free trial: {e}")
    raise HTTPException(status_code=500, detail=str(e))
