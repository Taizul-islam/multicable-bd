# Multicable BD — Full Stack Digital Streaming & IPTV Platform

Welcome to **Multicable BD**, a high-performance streaming platform consisting of a **Next.js 16 Frontend** and a **Python FastAPI Backend**.

---

## 🚀 Repository Structure

```text
multicable_backend/
├── backend/                        # FastAPI Python Backend API Engine
└── website/                        # Next.js 16 Frontend & Admin Dashboard
```

---

## ⚙️ Production Deployment Guide (For USA Client & Deployment)

### 1. Frontend Configuration (`website/.env.local`)
To ensure the website connects to the correct production backend API (and avoids falling back to `http://localhost:8000`), make sure the environment variables are correctly set on your hosting platform (Vercel, AWS, VPS, etc.) or in `website/.env.local`:

```env
NEXT_PUBLIC_SITE_DOMAIN=https://multicablebd.com
NEXT_PUBLIC_API_URL=https://backend.multicablebd.com/api/v1
NEXT_PUBLIC_PAYPAL_CLIENT_ID=BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg
```

> **Important**: If you see `http://localhost:8000` appearing in the frontend, verify that `NEXT_PUBLIC_API_URL` is properly defined in your hosting provider's environment variables dashboard (e.g. Vercel Project Settings -> Environment Variables) and that you have re-deployed/rebuilt the project.

---

### 2. How to Upload & Deploy

1. **Upload Files**: Upload the `website/` and `backend/` folders to your production server or hosting platform.
2. **Backend Setup**:
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
3. **Frontend Setup & Build**:
   ```bash
   cd website
   npm install
   npm run build
   npm start
   ```
4. **Reload**: Simply upload updated files, restart the Uvicorn / Next.js processes, and reload the browser!
