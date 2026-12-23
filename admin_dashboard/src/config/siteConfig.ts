// ==========================================
// ENVIRONMENT FLAVOR SWITCH: "dev" or "live"
// ==========================================
// Change this to "live" when deploying to production, or "dev" for local testing.
const CURRENT_ENVIRONMENT: "dev" | "live" = "live";

const API_ENDPOINTS = {
  dev: "http://38.58.176.17:8000/api/v1",
  live: "https://apimedia.proyazan.com/api/v1",
};

const SITE_DOMAINS = {
  dev: "http://localhost:3000",
  live: "https://adminmedia.proyazan.com",
};

const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
      if (hostname.includes("adminmedia") || hostname.includes("media") || hostname.includes("proyazan")) {
        return `https://apimedia.proyazan.com/api/v1`;
      }
      return `${protocol}//${hostname}:8000/api/v1`;
    }
  }
  return API_ENDPOINTS[CURRENT_ENVIRONMENT];
};

export const siteConfig = {
  name: "Proyazan Media",
  tagline: "Digital Streaming & IPTV Service",
  environment: CURRENT_ENVIRONMENT,
  domain: SITE_DOMAINS[CURRENT_ENVIRONMENT].replace(/\/$/, ""),
  apiUrl: getApiUrl().replace(/\/$/, ""),

  payment: {
    paypalClientId:
      process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ||
      "BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg",
    currency: "USD",
    currencySymbol: "$",
    activationFee: 1.0,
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
    aboutContent: "multicable_about_content",
    moviesContent: "multicable_movies_content",
  },

  media: {
    logo: "/images/hero-billboard.png",
    defaultHeroBg: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
    defaultFamilyBg: "/images/who-we-are-family.png",
  },
};
