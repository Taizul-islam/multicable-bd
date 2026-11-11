# Multicable BD — Frontend Web Application

Welcome to the developer documentation for the **Multicable BD** web frontend built with **Next.js 16**, **TypeScript**, and **Tailwind CSS**.

---

## 🚀 Frontend Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript & React 19
- **Styling**: Tailwind CSS & Glassmorphism UI Components
- **Payments**: Official `@paypal/react-paypal-js` Smart Payment Buttons
- **State & Storage**: Reactive `localStorage` utilities with custom window events
- **Centralized Config**: `src/config/siteConfig.ts`

---

## 📁 Frontend Directory Structure

```text
multicable/
├── backend/                        # Dedicated FastAPI Backend Service
└── website/                        # Next.js Frontend Application
    ├── src/
    │   ├── app/                    # App Router Pages
    │   │   ├── admin/              # Admin Dashboard (18 Management Tabs)
    │   │   ├── cart/               # Shopping Cart Page
    │   │   ├── checkout/           # Checkout Page with PayPal Smart Buttons
    │   │   ├── channels/           # Live TV Streams Catalog
    │   │   ├── dashboard/          # Customer Portal Dashboard
    │   │   ├── download-app/       # Android TV & Mobile App Downloads Page
    │   │   ├── movies-and-series/  # Movies & Series On-Demand Page
    │   │   ├── packages/           # Pricing Plans Catalog
    │   │   ├── privacy-policy/     # Dynamic Privacy Policy Page
    │   │   ├── subscriptions/      # Active Subscriptions & Device Monitor
    │   │   ├── terms/              # Dynamic Terms & Conditions Page
    │   │   └── page.tsx            # Homepage
    │   ├── components/             # Reusable UI Components
    │   ├── config/
    │   │   └── siteConfig.ts       # CENTRALIZED WEBSITE CONFIGURATION
    │   └── utils/                  # API Clients & Storage Helpers
    │       ├── adminApi.ts         # Admin & User API Client
    │       ├── cartStorage.ts      # Reactive Cart Storage Utilities
    │       └── channelsApi.ts      # IPTV Stream Client & Logo Proxy Helper
    └── public/                     # Static Assets & Media
        └── images/
            └── uploads/            # Admin Uploaded Media Assets
```

---

## ⚙️ Centralized Website Configuration (`src/config/siteConfig.ts`)

All website configuration constants, API URLs, PayPal Client IDs, support contact details, phone numbers, storage keys, and download links are consolidated in **`src/config/siteConfig.ts`**:

```typescript
export const siteConfig = {
  name: "Multicable BD",
  tagline: "Digital Streaming & IPTV Service",
  domain: process.env.NEXT_PUBLIC_SITE_DOMAIN || "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",

  payment: {
    paypalClientId:
      process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ||
      "BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg",
    currency: "USD",
    currencySymbol: "$",
    activationFee: 5.0,
    merchantFeeRate: 0.03,
  },

  contact: {
    email: "multicablebd@gmail.com",
    supportEmail: "info@multicablebd.com",
    phonePrimary: "+1 (929) 739-6602",
    phoneSecondary: "+880 1316-433661",
    whatsapp: "+880 1316-433661",
    telegramUrl: "https://t.me/multicablebd",
    address: "Dhaka, Bangladesh",
  },

  app: {
    firestickDownloaderCode: "279410",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.multicablebd.user",
    androidApkUrl: "https://multicablebd.com/downloads/multicable-v2.4.1.apk",
  },

  storageKeys: {
    cart: "tbox_cart",
    user: "tbox_user",
  },
};
```

---

## 🛠️ How to Run Frontend Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```
   - Web Application: [http://localhost:3000](http://localhost:3000)
   - Admin Dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🌐 Connecting to Backend Service

The frontend communicates with the FastAPI backend service located at `../backend` via REST API requests routed to `siteConfig.apiUrl` (`http://localhost:8000/api/v1`).
