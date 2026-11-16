# Multicable BD — FastAPI Backend API Engine

Welcome to the backend developer documentation for **Multicable BD**, a high-performance Python **FastAPI** service with an async **PostgreSQL** database, PayPal Payment Gateway integration, device limit enforcement, and public REST APIs for Web, Android Mobile, and Android TV applications.

---

## 🚀 Backend Tech Stack

- **Framework**: Python FastAPI (v1.0.0)
- **Database**: PostgreSQL (`multicable_bd_db`) with `asyncpg` driver & SQLAlchemy Async ORM
- **ASGI Server**: Uvicorn (`http://localhost:8000`)
- **Authentication**: Bcrypt password hashing, OAuth2 bearer tokens, and Gmail SMTP password reset service
- **Payment Engine**: PayPal REST API (v2 Orders API with OAuth 2.0 Client Credentials)

---

## 📁 Backend Directory Structure

```text
multicable/
├── website/                        # Next.js Frontend Application
└── backend/                        # Dedicated FastAPI Backend Application
    ├── app/
    │   ├── api/v1/
    │   │   ├── endpoints/
    │   │   │   ├── admin.py        # Admin CMS CRUD (Users, Plans, Terms, Privacy, CMS, Uploads)
    │   │   │   ├── auth.py         # Auth, User Profile, Active Subscription & Device Limit APIs
    │   │   │   ├── channels.py     # Live IPTV Streams, Categories, Logo Proxy, TV Slides
    │   │   │   ├── health.py       # System Health Check
    │   │   │   └── payments.py     # PayPal REST API Order Creation & Capture Engine
    │   │   └── router.py           # API Router (/api/v1)
    │   ├── core/
    │   │   ├── config.py           # App Settings & Environment Variables
    │   │   ├── database.py         # Async SQLAlchemy Engine & Session
    │   │   ├── email.py            # SMTP Email Service (Gmail Relay)
    │   │   └── security.py         # Password Hashing & Encryption
    │   ├── models/
    │   │   ├── admin_models.py     # PostgreSQL ORM Models (Plans, Subscriptions, CMS, Devices)
    │   │   └── user.py             # User Model
    │   └── schemas/
    │       └── user.py             # Pydantic Request/Response Schemas
    ├── main.py                     # FastAPI App Entrypoint, CORS, Static File Serving
    └── requirements.txt            # Python Dependencies
```

---

## 🔧 Environment Variables Setup (`backend/.env`)

Create or update `.env` inside the `backend/` directory:

```env
PROJECT_NAME="Multicable BD Backend API"
VERSION="1.0.0"
DATABASE_URL="postgresql+asyncpg://postgres:miurin@localhost:5432/multicable_bd_db"

# PayPal Credentials (sandbox or live)
PAYPAL_MODE="live"
PAYPAL_CLIENT_ID="BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg"
PAYPAL_SECRET_KEY="EP26QqvWwl7S0BSXR7XJdRJ-6p-ECfu-tr6fdJ4Yf-GR8OPCHMmF0bZLaPWVAB216ToOjYlIF6VaBxUr"

# SMTP Email Configuration (Password Reset PINs)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="multicablebd@gmail.com"
SMTP_PASSWORD="[YOUR_GMAIL_APP_PASSWORD]"
EMAILS_FROM_EMAIL="multicablebd@gmail.com"
EMAILS_FROM_NAME="Multicable BD"
```

---

## 🛠️ How to Run Backend Locally

1. **Create & Activate Virtual Environment**:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start FastAPI Server**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   - Interactive Swagger API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
   - OpenAPI Specification: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)
   - System Health Check: [http://localhost:8000/api/v1/health/](http://localhost:8000/api/v1/health/)

---

## 📱 REST API Specification & Endpoint Reference

### **1. Public & Android Native App APIs**

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/channels/streams` | Fetches live IPTV stream channels |
| `GET` | `/api/v1/channels/categories` | Fetches live TV categories |
| `GET` | `/api/v1/channels/logo-proxy?url=...` | Proxies IPTV channel logos server-side with CORS headers |
| `GET` | `/api/v1/channels/tv-slides` | Returns active Android TV App Carousel Banners |
| `GET` | `/api/v1/auth/me/subscription?email=...` | Returns user active subscription, plan details, & device allowance (`devices_limit`) |
| `POST` | `/api/v1/auth/me/device-heartbeat` | Pings active device session & enforces max device limits (e.g. 1, 2, or 3 devices) |
| `GET` | `/api/v1/auth/me/active-devices?email=...` | Lists currently active streaming devices for the account |
| `DELETE` | `/api/v1/auth/me/active-devices?email=...&device_id=...` | Disconnects an active device session to free up a slot |

### **2. PayPal Payment Gateway APIs**

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/payments/paypal/create-order` | Generates a PayPal checkout `orderID` for the cart grand total |
| `POST` | `/api/v1/payments/paypal/capture-order` | Captures PayPal payment & automatically creates/activates subscription in PostgreSQL |

### **3. Admin CMS APIs**

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET/PUT` | `/api/v1/admin/movies-content` | Manage Movies & Series Page CMS |
| `GET/PUT` | `/api/v1/admin/about-content` | Manage About Us Page CMS |
| `GET/PUT` | `/api/v1/admin/contact-info` | Manage Company Contact Info & Socials |
| `GET/POST/PUT/DELETE` | `/api/v1/admin/terms` | Manage Terms & Conditions clauses |
| `GET/POST/PUT/DELETE` | `/api/v1/admin/privacy` | Manage Privacy Policy clauses |
| `POST` | `/api/v1/admin/upload` | Upload image files directly to `website/public/images/uploads/` |

---

## 🔒 Device Allowance & Session Management Logic

1. **Plan Device Allowance**:
   - In PostgreSQL `plans` table, each plan defines `devices_count` (e.g., `1`, `2`, `3`).
2. **Device Heartbeat Ping**:
   - When an Android TV / Mobile app or Web player streams, it calls `POST /auth/me/device-heartbeat` passing `device_id` and `device_name`.
3. **Limit Enforcement**:
   - If active sessions < `devices_limit`, returns `{ "allowed": true }`.
   - If active sessions $\ge$ `devices_limit`, rejects connection and returns `{ "allowed": false, "message": "Maximum device limit reached..." }`.
4. **Stale Auto-Cleanup**:
   - Device sessions inactive for > 5 minutes are automatically purged.
