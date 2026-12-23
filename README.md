# Proyazan Media — Full-Stack Digital Streaming & IPTV Platform

Welcome to **Proyazan Media**, a high-performance streaming platform consisting of a **Next.js 16 Main Website**, a **Next.js Admin Dashboard Portal**, and a **Python FastAPI Backend Engine**.

---

## 🚀 Repository Structure

```text
website_backend/
├── backend/                        # FastAPI Python Backend API Engine
├── admin_dashboard/                # Next.js 16 Admin Dashboard Portal (https://adminmedia.proyazan.com)
└── website/                        # Next.js 16 Main Website Frontend (https://media.proyazan.com)
```

---

## ⚙️ Active Live Production Configuration

* **Backend Base API URL:** `https://apimedia.proyazan.com/api/v1`
* **Main Website Domain:** `https://media.proyazan.com`
* **Admin Dashboard Domain:** `https://adminmedia.proyazan.com`
* **Brand Name:** `Proyazan Media`

---

## ⚙️ Production Deployment Guide

### 1. Frontend & Admin Environment Configuration (`.env.local`)
To ensure the website and admin portal connect to the production backend API (`apimedia.proyazan.com`), verify environment variables in `website/.env.local` and `admin_dashboard/.env.local`:

```env
NEXT_PUBLIC_SITE_DOMAIN=https://media.proyazan.com
NEXT_PUBLIC_API_URL=https://apimedia.proyazan.com/api/v1
NEXT_PUBLIC_PAYPAL_CLIENT_ID=BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg
```

---

### 2. How to Build & Deploy

1. **Backend Engine Setup**:
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

2. **Main Website Setup**:
   ```bash
   cd website
   npm install
   npm run build
   npm start
   ```

3. **Admin Dashboard Setup**:
   ```bash
   cd admin_dashboard
   npm install
   npm run build
   npm start
   ```
