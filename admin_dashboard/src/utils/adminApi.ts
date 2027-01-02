import { siteConfig } from "@/config/siteConfig";
import { getAuthToken } from "@/utils/googleAuth";

const API_BASE_URL = siteConfig.apiUrl;

const _nativeFetch = typeof window !== "undefined" ? window.fetch : globalThis.fetch;
const fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const headers = new Headers(init?.headers || {});
  if (!headers.has("Content-Type") && init?.body && typeof init.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  const token = getAuthToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return _nativeFetch(input, {
    ...init,
    headers,
  });
};

export { fetch };

export interface AdminStats {
  total_users: int;
  active_users: int;
  admin_users: int;
  total_subscriptions: int;
  active_services: int;
  monthly_revenue: float;
  system_status: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  picture?: string | null;
  provider: string;
  is_active: bool;
  is_admin: bool;
  created_at?: string | null;
  planName?: string;
  devicesCount?: number;
}

export interface AdminPlan {
  id: number;
  name: string;
  price: number;
  devices_count: number;
  duration_months: number;
  description: string;
  is_popular?: boolean;
  active_subscribers?: number;
  trial_days?: number;
  features?: string[];
}

export interface UserSubscription {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  plan_id: number;
  plan_name: string;
  devices_count: number;
  price: number;
  started_at: string;
  expires_at: string;
  auto_renew: boolean;
  is_active: boolean;
  xtream_username?: string | null;
  xtream_password?: string | null;
  server_url?: string | null;
  max_connections?: number;
}

export interface AdminCoupon {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_amount: number;
  label: string;
  is_active: boolean;
  usage_count: number;
  expires_at?: string | null;
  created_at?: string | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: "Unread" | "Read" | "Replied";
  sms_service_updates?: boolean;
  sms_promotional_updates?: boolean;
  created_at: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  author: string;
  category: string;
  image: string;
  excerpt: string;
  content: string;
  comments_count: number;
  published_date: string;
  is_published: boolean;
  created_at: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  order_num?: number;
  is_active: boolean;
  created_at?: string;
}

export interface AppRelease {
  id: number;
  platform: string;
  version: string;
  download_url: string;
  downloader_code?: string | null;
  file_size?: string | null;
  notes?: string | null;
  downloads_count: number;
  is_active: boolean;
  created_at?: string;
}

export interface SupportedDevice {
  id: number;
  name: string;
  category: string;
  image_url?: string | null;
  is_tbox?: boolean;
  description?: string | null;
  is_active: boolean;
  order_num?: number;
  created_at?: string;
}

export interface XtreamSettings {
  server_url: string;
  test_username: string;
  test_password: string;
  real_username: string;
  real_password: string;
  updated_at?: string;
}

export interface ContactInfoSettings {
  phone_1: string;
  phone_2: string;
  email_1: string;
  email_2: string;
  address: string;
  facebook_url: string;
  twitter_url: string;
  instagram_url: string;
  youtube_url: string;
  whatsapp_number: string;
  telegram_url: string;
  linkedin_url: string;
  updated_at?: string;
}

export interface HeroSlide {
  id: number;
  badge: string;
  headline: string;
  description: string;
  bg_image: string;
  order_num: number;
  is_active: boolean;
  created_at?: string;
}

export interface CreateHeroSlideParams {
  badge?: string;
  headline: string;
  description: string;
  bg_image: string;
  order_num?: number;
  is_active?: boolean;
}

export interface UpdateHeroSlideParams {
  badge?: string;
  headline?: string;
  description?: string;
  bg_image?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface AboutPageContentSettings {
  hero_title: string;
  hero_bg_image: string;
  story_badge: string;
  story_title: string;
  story_p1: string;
  story_p2: string;
  story_features_json: string;
  story_image_1: string;
  story_image_2: string;
  story_price_label: string;
  stats_json: string;
  pillars_badge: string;
  pillars_title: string;
  pillars_subtitle: string;
  pillars_json: string;
  vod_badge: string;
  vod_title: string;
  vod_bg_image: string;
  vod_button_text: string;
  testimonials_json: string;
  updated_at?: string;
}

export interface TvAppSlide {
  id: number;
  title: string;
  image_url: string;
  target_type: string;
  target_value: string;
  order_num: number;
  is_active: boolean;
  created_at?: string;
}

export interface CreateTvAppSlideParams {
  title: string;
  image_url: string;
  target_type?: string;
  target_value?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface UpdateTvAppSlideParams {
  title?: string;
  image_url?: string;
  target_type?: string;
  target_value?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface TermsClause {
  id: number;
  section_num: number;
  title: string;
  content: string;
  is_alert: boolean;
  order_num: number;
  is_active: boolean;
  created_at?: string;
}

export interface CreateTermsClauseParams {
  section_num?: number;
  title: string;
  content: string;
  is_alert?: boolean;
  order_num?: number;
  is_active?: boolean;
}

export interface UpdateTermsClauseParams {
  section_num?: number;
  title?: string;
  content?: string;
  is_alert?: boolean;
  order_num?: number;
  is_active?: boolean;
}

export interface PrivacyClause {
  id: number;
  section_num: number;
  title: string;
  content: string;
  order_num: number;
  is_active: boolean;
  created_at?: string;
}

export interface CreatePrivacyClauseParams {
  section_num?: number;
  title: string;
  content: string;
  order_num?: number;
  is_active?: boolean;
}

export interface UpdatePrivacyClauseParams {
  section_num?: number;
  title?: string;
  content?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface UserSubscriptionStatus {
  user_id: number;
  user_email: string;
  user_name: string;
  has_active_subscription: boolean;
  subscription_id?: number;
  plan_id?: number;
  plan_name: string;
  devices_limit: number;
  duration_months: number;
  status: string;
  start_date?: string;
  end_date?: string;
  days_remaining: number;
  auto_renew: boolean;
  server_max_connections: number;
  xtream_username?: string | null;
  xtream_password?: string | null;
  server_url?: string | null;
  max_connections?: number;
}

export interface UserDeviceItem {
  device_id: string;
  device_name: string;
  device_type: string;
  ip_address?: string;
  last_ping_at?: string;
  is_active: boolean;
}

export interface DeviceHeartbeatResponse {
  allowed: boolean;
  message: string;
  active_devices_count: number;
  devices_limit: number;
  active_devices: UserDeviceItem[];
}

export interface MoviesPageContentSettings {
  hero_title: string;
  hero_bg_image: string;
  services_badge: string;
  services_title: string;
  services_cards_json: string;
  facility_badge: string;
  facility_title: string;
  facility_description: string;
  facility_features_json: string;
  facility_image: string;
  facility_price_tag: string;
  vod_badge: string;
  vod_title: string;
  vod_bg_image: string;
  vod_button_text: string;
  updated_at?: string;
}

export interface CreateDeviceParams {
  name: string;
  category?: string;
  image_url?: string;
  is_tbox?: boolean;
  description?: string;
  is_active?: boolean;
}

export interface UpdateDeviceParams {
  name?: string;
  category?: string;
  image_url?: string;
  is_tbox?: boolean;
  description?: string;
  is_active?: boolean;
}

export interface CreateAppReleaseParams {
  platform: string;
  version: string;
  download_url: string;
  downloader_code?: string;
  file_size?: string;
  notes?: string;
  is_active?: boolean;
}

export interface UpdateAppReleaseParams {
  platform?: string;
  version?: string;
  download_url?: string;
  downloader_code?: string;
  file_size?: string;
  notes?: string;
  is_active?: boolean;
}

export interface CreateFaqParams {
  question: string;
  answer: string;
  category?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface UpdateFaqParams {
  question?: string;
  answer?: string;
  category?: string;
  order_num?: number;
  is_active?: boolean;
}

export interface CreateBlogPostParams {
  title: string;
  slug?: string;
  author?: string;
  category?: string;
  image?: string;
  excerpt: string;
  content: string;
  is_published?: boolean;
}

export interface UpdateBlogPostParams {
  title?: string;
  slug?: string;
  author?: string;
  category?: string;
  image?: string;
  excerpt?: string;
  content?: string;
  is_published?: boolean;
}

export interface SendContactMessageParams {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  sms_service_updates?: boolean;
  sms_promotional_updates?: boolean;
}

export interface CreateAdminUserParams {
  name: string;
  email: string;
  password: str;
  phone?: string;
  is_admin: boolean;
  is_active: boolean;
}

export interface UpdateAdminUserParams {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  is_admin?: boolean;
  is_active?: boolean;
}

export interface CreateAdminPlanParams {
  name: string;
  price: number;
  devices_count: number;
  duration_months?: number;
  description: string;
  is_popular?: boolean;
  trial_days?: number;
  features?: string[];
}

export interface UpdateAdminPlanParams {
  name?: string;
  price?: number;
  devices_count?: number;
  duration_months?: number;
  description?: string;
  is_popular?: boolean;
  trial_days?: number;
  features?: string[];
}

export interface AssignSubscriptionParams {
  user_id: number;
  plan_id: number;
  duration_months?: number;
  auto_renew?: boolean;
}

export interface CreateAdminCouponParams {
  code: string;
  discount_type: "percent" | "fixed";
  discount_amount: number;
  label: string;
  is_active?: boolean;
  expires_at?: string;
}

export interface UpdateAdminCouponParams {
  code?: string;
  discount_type?: "percent" | "fixed";
  discount_amount?: number;
  label?: string;
  is_active?: boolean;
  expires_at?: string;
}

type int = number;
type float = number;
type bool = boolean;
type str = string;

// Initial Fallback Xtream Settings
export const INITIAL_MOCK_XTREAM: XtreamSettings = {
  server_url: "",
  test_username: "",
  test_password: "",
  real_username: "",
  real_password: "",
  updated_at: "2026-03-01T00:00:00Z",
};

// Initial Fallback Mock Supported Devices
export const INITIAL_MOCK_DEVICES: SupportedDevice[] = [];

// Initial Fallback Mock App Releases
export const INITIAL_MOCK_APP_RELEASES: AppRelease[] = [];

// Initial Fallback Mock FAQs
export const INITIAL_MOCK_FAQS: FaqItem[] = [];

// Initial Fallback Mock Blog Posts
export const INITIAL_MOCK_BLOG_POSTS: BlogPost[] = [];

// Initial Fallback Mock Contact Messages
export const INITIAL_MOCK_CONTACT_MESSAGES: ContactMessage[] = [];

// Initial Fallback Mock Coupons
export const INITIAL_MOCK_COUPONS: AdminCoupon[] = [];

// Initial Fallback Mock Plans
export const INITIAL_MOCK_PLANS: AdminPlan[] = [];

// Initial Fallback Mock User Subscriptions
export const INITIAL_MOCK_SUBSCRIPTIONS: UserSubscription[] = [];

// Initial Fallback Mock Users
export const INITIAL_MOCK_USERS: AdminUser[] = [];

export async function fetchAdminStats(): Promise<AdminStats> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stats`);
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // API server offline fallback
  }

  return {
    total_users: INITIAL_MOCK_USERS.length,
    active_users: INITIAL_MOCK_USERS.filter((u) => u.is_active).length,
    admin_users: INITIAL_MOCK_USERS.filter((u) => u.is_admin).length,
    total_subscriptions: INITIAL_MOCK_SUBSCRIPTIONS.length + 139,
    active_services: INITIAL_MOCK_SUBSCRIPTIONS.length + 125,
    monthly_revenue: 5490.00,
    system_status: "Operational",
  };
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users`, { cache: "no-store" });
    if (res.ok) {
      const users: AdminUser[] = await res.json();
      if (Array.isArray(users)) return users;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_USERS;
}

export async function createAdminUser(
  params: CreateAdminUserParams
): Promise<{ success: boolean; user?: AdminUser; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, user: data };
    } else {
      return { success: false, message: data.detail || "Failed to create user" };
    }
  } catch {
    // Fallback offline mock creation
    const newUser: AdminUser = {
      id: Date.now(),
      name: params.name,
      email: params.email,
      phone: params.phone,
      provider: "email",
      is_active: params.is_active,
      is_admin: params.is_admin,
      created_at: new Date().toISOString(),
      planName: "Starter Pack (1 Device)",
      devicesCount: 1,
    };
    INITIAL_MOCK_USERS.unshift(newUser);
    return { success: true, user: newUser };
  }
}

export async function updateAdminUser(
  userId: number,
  params: UpdateAdminUserParams
): Promise<{ success: boolean; user?: AdminUser; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, user: data };
    } else {
      return { success: false, message: data.detail || "Failed to update user" };
    }
  } catch {
    // Fallback offline mock update
    const existing = INITIAL_MOCK_USERS.find((u) => u.id === userId);
    if (existing) {
      if (params.name !== undefined) existing.name = params.name;
      if (params.email !== undefined) existing.email = params.email;
      if (params.phone !== undefined) existing.phone = params.phone;
      if (params.is_active !== undefined) existing.is_active = params.is_active;
      if (params.is_admin !== undefined) existing.is_admin = params.is_admin;
      return { success: true, user: { ...existing } };
    }
    return { success: false, message: "User not found" };
  }
}

export async function updateAdminUserStatus(
  userId: number,
  params: { is_active?: boolean; is_admin?: boolean }
): Promise<{ success: boolean; user?: AdminUser; message?: string }> {
  try {
    let res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
    }

    if (res.ok) {
      const updatedUser = await res.json();
      return { success: true, user: updatedUser };
    } else {
      const errorData = await res.json();
      return { success: false, message: errorData.detail || "Failed to update user status." };
    }
  } catch (err: any) {
    try {
      const res2 = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (res2.ok) {
        const updatedUser = await res2.json();
        return { success: true, user: updatedUser };
      }
    } catch {}
    return { success: false, message: err?.message || "Network error during user status update." };
  }
}

export async function deleteAdminUser(
  userId: number
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, message: data.detail || "Failed to delete user" };
    }
  } catch {
    // Fallback offline mock delete
    const idx = INITIAL_MOCK_USERS.findIndex((u) => u.id === userId);
    if (idx !== -1) {
      INITIAL_MOCK_USERS.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- USER FULL DETAILS & DEVICE SESSIONS CLIENT FUNCTIONS ---

export interface UserDeviceSessionInfo {
  id: number;
  user_id: number;
  user_email: string;
  device_id: string;
  device_name: string;
  device_type: string;
  ip_address?: string;
  is_active: boolean;
  last_ping_at?: string;
  created_at?: string;
}

export interface UserFullDetailsData {
  user: AdminUser;
  subscriptions: UserSubscription[];
  active_subscription?: UserSubscription | null;
  device_sessions: UserDeviceSessionInfo[];
}

export async function fetchUserFullDetails(userId: number): Promise<UserFullDetailsData | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/full-details`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return null;
}

export async function disconnectAdminDeviceSession(sessionId: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/device-sessions/${sessionId}`, { method: "DELETE" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function toggleAdminDeviceSessionStatus(sessionId: number): Promise<boolean> {
  try {
    let res = await fetch(`${API_BASE_URL}/admin/users/device-sessions/${sessionId}/toggle`, { method: "POST" });
    if (!res.ok) {
      res = await fetch(`${API_BASE_URL}/admin/users/device-sessions/${sessionId}/status`, { method: "PATCH" });
    }
    return res.ok;
  } catch {
    return false;
  }
}

// --- PLANS & SUBSCRIPTION CLIENT FUNCTIONS ---

export async function fetchAdminPlans(): Promise<AdminPlan[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/plans`, { cache: "no-store" });
    if (res.ok) {
      const plans = await res.json();
      if (Array.isArray(plans)) return plans;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_PLANS;
}

export async function createAdminPlan(
  params: CreateAdminPlanParams
): Promise<{ success: boolean; plan?: AdminPlan; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/plans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, plan: data };
    } else {
      return { success: false, message: data.detail || "Failed to create plan" };
    }
  } catch {
    // Fallback offline mock plan creation
    const newPlan: AdminPlan = {
      id: Date.now(),
      name: params.name,
      price: params.price,
      devices_count: params.devices_count,
      duration_months: params.duration_months || 1,
      description: params.description,
      is_popular: params.is_popular || false,
      active_subscribers: 0,
      trial_days: params.trial_days || 0,
      features: params.features || ["Simultaneous Streaming", "24/7 Support"],
    };
    INITIAL_MOCK_PLANS.unshift(newPlan);
    return { success: true, plan: newPlan };
  }
}

export async function updateAdminPlan(
  planId: number,
  params: UpdateAdminPlanParams
): Promise<{ success: boolean; plan?: AdminPlan; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, plan: data };
    } else {
      return { success: false, message: data.detail || "Failed to update plan" };
    }
  } catch {
    // Fallback offline mock update
    const existing = INITIAL_MOCK_PLANS.find((p) => p.id === planId);
    if (existing) {
      if (params.name !== undefined) existing.name = params.name;
      if (params.price !== undefined) existing.price = params.price;
      if (params.devices_count !== undefined) existing.devices_count = params.devices_count;
      if (params.duration_months !== undefined) existing.duration_months = params.duration_months;
      if (params.description !== undefined) existing.description = params.description;
      if (params.is_popular !== undefined) existing.is_popular = params.is_popular;
      if (params.trial_days !== undefined) existing.trial_days = params.trial_days;
      if (params.features !== undefined) existing.features = params.features;
      return { success: true, plan: { ...existing } };
    }
    return { success: false, message: "Plan not found" };
  }
}

export async function deleteAdminPlan(
  planId: number
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, message: data.detail || "Failed to delete plan" };
    }
  } catch {
    // Fallback offline mock delete
    const idx = INITIAL_MOCK_PLANS.findIndex((p) => p.id === planId);
    if (idx !== -1) {
      INITIAL_MOCK_PLANS.splice(idx, 1);
    }
    return { success: true };
  }
}

export async function fetchAdminSubscriptions(): Promise<UserSubscription[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/subscriptions`, { cache: "no-store" });
    if (res.ok) {
      const subs = await res.json();
      if (Array.isArray(subs)) return subs;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_SUBSCRIPTIONS;
}

export async function fetchPendingSubscriptions(): Promise<UserSubscription[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/subscriptions/pending`, { cache: "no-store" });
    if (res.ok) {
      const subs = await res.json();
      if (Array.isArray(subs)) return subs;
    }
  } catch {}
  return [];
}

export async function approveSubscription(subId: number): Promise<{ success: boolean; subscription?: UserSubscription; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/subscriptions/${subId}/approve`, {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true, subscription: data };
    } else {
      return { success: false, message: data.detail || "Failed to approve subscription" };
    }
  } catch (err: any) {
    return { success: false, message: err?.message || "Network error" };
  }
}

export async function rejectSubscription(subId: number): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/subscriptions/${subId}/reject`, {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true };
    } else {
      return { success: false, message: data.detail || "Failed to reject subscription" };
    }
  } catch (err: any) {
    return { success: false, message: err?.message || "Network error" };
  }
}

export async function assignUserSubscription(
  params: AssignSubscriptionParams
): Promise<{ success: boolean; subscription?: UserSubscription; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/subscriptions/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, subscription: data };
    } else {
      return { success: false, message: data.detail || "Failed to assign subscription" };
    }
  } catch {
    // Fallback offline mock assignment
    const plan = INITIAL_MOCK_PLANS.find((p) => p.id === params.plan_id) || INITIAL_MOCK_PLANS[0];
    const user = INITIAL_MOCK_USERS.find((u) => u.id === params.user_id) || INITIAL_MOCK_USERS[0];

    const now = new Date();
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + (params.duration_months || 1));

    const newSub: UserSubscription = {
      id: Date.now(),
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      plan_id: plan.id,
      plan_name: plan.name,
      devices_count: plan.devices_count,
      price: plan.price,
      started_at: now.toISOString(),
      expires_at: expiry.toISOString(),
      auto_renew: params.auto_renew ?? true,
      is_active: true,
    };

    INITIAL_MOCK_SUBSCRIPTIONS.unshift(newSub);
    if (plan.active_subscribers !== undefined) plan.active_subscribers += 1;

    return { success: true, subscription: newSub };
  }
}

// --- PROMO COUPON CLIENT FUNCTIONS ---

export async function fetchAdminCoupons(): Promise<AdminCoupon[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/coupons`, { cache: "no-store" });
    if (res.ok) {
      const coupons = await res.json();
      if (Array.isArray(coupons)) return coupons;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_COUPONS;
}

export async function createAdminCoupon(
  params: CreateAdminCouponParams
): Promise<{ success: boolean; coupon?: AdminCoupon; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/coupons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, coupon: data };
    } else {
      return { success: false, message: data.detail || "Failed to create coupon" };
    }
  } catch {
    // Fallback offline creation
    const newCoupon: AdminCoupon = {
      id: Date.now(),
      code: params.code.trim().toUpperCase(),
      discount_type: params.discount_type,
      discount_amount: params.discount_amount,
      label: params.label,
      is_active: params.is_active ?? true,
      usage_count: 0,
      expires_at: params.expires_at || "2026-12-31T23:59:59Z",
      created_at: new Date().toISOString(),
    };
    INITIAL_MOCK_COUPONS.unshift(newCoupon);
    return { success: true, coupon: newCoupon };
  }
}

export async function updateAdminCoupon(
  couponId: number,
  params: UpdateAdminCouponParams
): Promise<{ success: boolean; coupon?: AdminCoupon; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, coupon: data };
    } else {
      return { success: false, message: data.detail || "Failed to update coupon" };
    }
  } catch {
    // Fallback offline update
    const existing = INITIAL_MOCK_COUPONS.find((c) => c.id === couponId);
    if (existing) {
      if (params.code !== undefined) existing.code = params.code.trim().toUpperCase();
      if (params.discount_type !== undefined) existing.discount_type = params.discount_type;
      if (params.discount_amount !== undefined) existing.discount_amount = params.discount_amount;
      if (params.label !== undefined) existing.label = params.label;
      if (params.is_active !== undefined) existing.is_active = params.is_active;
      if (params.expires_at !== undefined) existing.expires_at = params.expires_at;
      return { success: true, coupon: { ...existing } };
    }
    return { success: false, message: "Coupon not found" };
  }
}

export async function toggleAdminCouponStatus(
  couponId: number,
  isActive: boolean
): Promise<{ success: boolean; coupon?: AdminCoupon; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, coupon: data };
    }
  } catch {
    // Fallback offline toggle
  }

  const existing = INITIAL_MOCK_COUPONS.find((c) => c.id === couponId);
  if (existing) {
    existing.is_active = isActive;
    return { success: true, coupon: { ...existing } };
  }

  return { success: false, message: "Coupon not found" };
}

export async function deleteAdminCoupon(
  couponId: number
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, message: data.detail || "Failed to delete coupon" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_COUPONS.findIndex((c) => c.id === couponId);
    if (idx !== -1) {
      INITIAL_MOCK_COUPONS.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- CONTACT MESSAGES CLIENT FUNCTIONS ---

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact`, { cache: "no-store" });
    if (res.ok) {
      const msgs = await res.json();
      if (Array.isArray(msgs)) return msgs;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_CONTACT_MESSAGES;
}

export async function sendContactMessage(
  params: SendContactMessageParams
): Promise<{ success: boolean; message?: ContactMessage; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, message: data };
    } else {
      return { success: false, detail: data.detail || "Failed to send message" };
    }
  } catch {
    // Fallback offline mock message
    const newMsg: ContactMessage = {
      id: Date.now(),
      name: params.name,
      email: params.email,
      phone: params.phone,
      subject: params.subject,
      message: params.message,
      status: "Unread",
      created_at: new Date().toISOString(),
    };
    INITIAL_MOCK_CONTACT_MESSAGES.unshift(newMsg);
    return { success: true, message: newMsg };
  }
}

export async function updateMessageStatus(
  msgId: number,
  status: "Unread" | "Read" | "Replied"
): Promise<{ success: boolean; message?: ContactMessage; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact/${msgId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, message: data };
    }
  } catch {
    // Fallback offline update
  }

  const existing = INITIAL_MOCK_CONTACT_MESSAGES.find((m) => m.id === msgId);
  if (existing) {
    existing.status = status;
    return { success: true, message: { ...existing } };
  }

  return { success: false, detail: "Message not found" };
}

export async function deleteContactMessage(
  msgId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact/${msgId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete message" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_CONTACT_MESSAGES.findIndex((m) => m.id === msgId);
    if (idx !== -1) {
      INITIAL_MOCK_CONTACT_MESSAGES.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- BLOG POSTS CLIENT FUNCTIONS ---

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog`, { cache: "no-store" });
    if (res.ok) {
      const posts = await res.json();
      if (Array.isArray(posts)) return posts;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_BLOG_POSTS;
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog/${slug}`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export async function createBlogPost(
  params: CreateBlogPostParams
): Promise<{ success: boolean; post?: BlogPost; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, post: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create blog post" };
    }
  } catch {
    // Fallback offline creation
    const cleanTitle = params.title.trim();
    const cleanSlug =
      params.slug && params.slug.trim()
        ? params.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")
        : cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const now = new Date();
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const dateStr = `${months[now.getMonth()]}, ${now.getDate().toString().padStart(2, "0")} ${now.getFullYear()}`;

    const newPost: BlogPost = {
      id: Date.now(),
      title: cleanTitle,
      slug: cleanSlug,
      author: params.author || "Multicable BD Team",
      category: params.category || "Streaming Tips",
      image: params.image || "/images/about-experience.png",
      excerpt: params.excerpt,
      content: params.content,
      comments_count: 0,
      published_date: dateStr,
      is_published: params.is_published ?? true,
      created_at: now.toISOString(),
    };

    INITIAL_MOCK_BLOG_POSTS.unshift(newPost);
    return { success: true, post: newPost };
  }
}

export async function updateBlogPost(
  postId: number,
  params: UpdateBlogPostParams
): Promise<{ success: boolean; post?: BlogPost; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, post: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update blog post" };
    }
  } catch {
    // Fallback offline update
    const existing = INITIAL_MOCK_BLOG_POSTS.find((p) => p.id === postId);
    if (existing) {
      if (params.title !== undefined) existing.title = params.title;
      if (params.slug !== undefined) existing.slug = params.slug;
      if (params.author !== undefined) existing.author = params.author;
      if (params.category !== undefined) existing.category = params.category;
      if (params.image !== undefined) existing.image = params.image;
      if (params.excerpt !== undefined) existing.excerpt = params.excerpt;
      if (params.content !== undefined) existing.content = params.content;
      if (params.is_published !== undefined) existing.is_published = params.is_published;
      return { success: true, post: { ...existing } };
    }
    return { success: false, detail: "Blog Post not found" };
  }
}

export async function toggleBlogPostStatus(
  postId: number,
  isPublished: boolean
): Promise<{ success: boolean; post?: BlogPost; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: isPublished }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, post: data };
    }
  } catch {
    // Fallback offline toggle
  }

  const existing = INITIAL_MOCK_BLOG_POSTS.find((p) => p.id === postId);
  if (existing) {
    existing.is_published = isPublished;
    return { success: true, post: { ...existing } };
  }

  return { success: false, detail: "Blog Post not found" };
}

export async function deleteBlogPost(
  postId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete blog post" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_BLOG_POSTS.findIndex((p) => p.id === postId);
    if (idx !== -1) {
      INITIAL_MOCK_BLOG_POSTS.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- FAQ CLIENT FUNCTIONS ---

export async function fetchFaqs(): Promise<FaqItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/faq`, { cache: "no-store" });
    if (res.ok) {
      const faqs = await res.json();
      if (Array.isArray(faqs)) return faqs;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_FAQS;
}

export async function createFaq(
  params: CreateFaqParams
): Promise<{ success: boolean; faq?: FaqItem; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/faq`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, faq: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create FAQ" };
    }
  } catch {
    // Fallback offline creation
    const newFaq: FaqItem = {
      id: Date.now(),
      question: params.question.trim(),
      answer: params.answer.trim(),
      category: params.category || "General",
      order_num: params.order_num || INITIAL_MOCK_FAQS.length + 1,
      is_active: params.is_active ?? true,
      created_at: new Date().toISOString(),
    };
    INITIAL_MOCK_FAQS.push(newFaq);
    return { success: true, faq: newFaq };
  }
}

export async function updateFaq(
  faqId: number,
  params: UpdateFaqParams
): Promise<{ success: boolean; faq?: FaqItem; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, faq: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update FAQ" };
    }
  } catch {
    // Fallback offline update
    const existing = INITIAL_MOCK_FAQS.find((f) => f.id === faqId);
    if (existing) {
      if (params.question !== undefined) existing.question = params.question;
      if (params.answer !== undefined) existing.answer = params.answer;
      if (params.category !== undefined) existing.category = params.category;
      if (params.order_num !== undefined) existing.order_num = params.order_num;
      if (params.is_active !== undefined) existing.is_active = params.is_active;
      return { success: true, faq: { ...existing } };
    }
    return { success: false, detail: "FAQ not found" };
  }
}

export async function toggleFaqStatus(
  faqId: number,
  isActive: boolean
): Promise<{ success: boolean; faq?: FaqItem; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, faq: data };
    }
  } catch {
    // Fallback offline toggle
  }

  const existing = INITIAL_MOCK_FAQS.find((f) => f.id === faqId);
  if (existing) {
    existing.is_active = isActive;
    return { success: true, faq: { ...existing } };
  }

  return { success: false, detail: "FAQ not found" };
}

export async function deleteFaq(
  faqId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete FAQ" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_FAQS.findIndex((f) => f.id === faqId);
    if (idx !== -1) {
      INITIAL_MOCK_FAQS.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- APP RELEASES CLIENT FUNCTIONS ---

export async function fetchAppReleases(): Promise<AppRelease[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/apps`, { cache: "no-store" });
    if (res.ok) {
      const apps = await res.json();
      if (Array.isArray(apps)) return apps;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_APP_RELEASES;
}

export async function createAppRelease(
  params: CreateAppReleaseParams
): Promise<{ success: boolean; app?: AppRelease; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/apps`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, app: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create app release" };
    }
  } catch {
    // Fallback offline creation
    const newApp: AppRelease = {
      id: Date.now(),
      platform: params.platform.trim(),
      version: params.version.trim(),
      download_url: params.download_url.trim(),
      downloader_code: params.downloader_code || null,
      file_size: params.file_size || null,
      notes: params.notes || null,
      downloads_count: 0,
      is_active: params.is_active ?? true,
      created_at: new Date().toISOString(),
    };
    INITIAL_MOCK_APP_RELEASES.unshift(newApp);
    return { success: true, app: newApp };
  }
}

export async function updateAppRelease(
  appId: number,
  params: UpdateAppReleaseParams
): Promise<{ success: boolean; app?: AppRelease; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, app: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update app release" };
    }
  } catch {
    // Fallback offline update
    const existing = INITIAL_MOCK_APP_RELEASES.find((a) => a.id === appId);
    if (existing) {
      if (params.platform !== undefined) existing.platform = params.platform;
      if (params.version !== undefined) existing.version = params.version;
      if (params.download_url !== undefined) existing.download_url = params.download_url;
      if (params.downloader_code !== undefined) existing.downloader_code = params.downloader_code;
      if (params.file_size !== undefined) existing.file_size = params.file_size;
      if (params.notes !== undefined) existing.notes = params.notes;
      if (params.is_active !== undefined) existing.is_active = params.is_active;
      return { success: true, app: { ...existing } };
    }
    return { success: false, detail: "App release not found" };
  }
}

export async function toggleAppReleaseStatus(
  appId: number,
  isActive: boolean
): Promise<{ success: boolean; app?: AppRelease; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, app: data };
    }
  } catch {
    // Fallback offline toggle
  }

  const existing = INITIAL_MOCK_APP_RELEASES.find((a) => a.id === appId);
  if (existing) {
    existing.is_active = isActive;
    return { success: true, app: { ...existing } };
  }

  return { success: false, detail: "App release not found" };
}

export async function deleteAppRelease(
  appId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete app release" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_APP_RELEASES.findIndex((a) => a.id === appId);
    if (idx !== -1) {
      INITIAL_MOCK_APP_RELEASES.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- SUPPORTED DEVICES CLIENT FUNCTIONS ---

export async function fetchSupportedDevices(): Promise<SupportedDevice[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/devices`, { cache: "no-store" });
    if (res.ok) {
      const devices = await res.json();
      if (Array.isArray(devices)) return devices;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_DEVICES;
}

export async function createSupportedDevice(
  params: CreateDeviceParams
): Promise<{ success: boolean; device?: SupportedDevice; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/devices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, device: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create supported device" };
    }
  } catch {
    // Fallback offline creation
    const newDevice: SupportedDevice = {
      id: Date.now(),
      name: params.name.trim(),
      category: params.category || "Smart TV",
      image_url: params.image_url || null,
      is_tbox: params.is_tbox ?? false,
      description: params.description || null,
      is_active: params.is_active ?? true,
      order_num: INITIAL_MOCK_DEVICES.length + 1,
      created_at: new Date().toISOString(),
    };
    INITIAL_MOCK_DEVICES.push(newDevice);
    return { success: true, device: newDevice };
  }
}

export async function updateSupportedDevice(
  deviceId: number,
  params: UpdateDeviceParams
): Promise<{ success: boolean; device?: SupportedDevice; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, device: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update device" };
    }
  } catch {
    // Fallback offline update
    const existing = INITIAL_MOCK_DEVICES.find((d) => d.id === deviceId);
    if (existing) {
      if (params.name !== undefined) existing.name = params.name;
      if (params.category !== undefined) existing.category = params.category;
      if (params.image_url !== undefined) existing.image_url = params.image_url;
      if (params.is_tbox !== undefined) existing.is_tbox = params.is_tbox;
      if (params.description !== undefined) existing.description = params.description;
      if (params.is_active !== undefined) existing.is_active = params.is_active;
      return { success: true, device: { ...existing } };
    }
    return { success: false, detail: "Device not found" };
  }
}

export async function toggleDeviceStatus(
  deviceId: number,
  isActive: boolean
): Promise<{ success: boolean; device?: SupportedDevice; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    if (res.ok) {
      const data = await res.json();
      return { success: true, device: data };
    }
  } catch {
    // Fallback offline toggle
  }

  const existing = INITIAL_MOCK_DEVICES.find((d) => d.id === deviceId);
  if (existing) {
    existing.is_active = isActive;
    return { success: true, device: { ...existing } };
  }

  return { success: false, detail: "Device not found" };
}

export async function deleteSupportedDevice(
  deviceId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete device" };
    }
  } catch {
    // Fallback offline delete
    const idx = INITIAL_MOCK_DEVICES.findIndex((d) => d.id === deviceId);
    if (idx !== -1) {
      INITIAL_MOCK_DEVICES.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- FILE UPLOAD CLIENT FUNCTION WITH AUTO-COMPRESSION ---

function compressImageFile(file: File, maxWidth = 1920, maxHeight = 1080, quality = 0.85): Promise<File> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || file.type === "image/svg+xml" || file.size <= 300 * 1024) {
      resolve(file);
      return;
    }

    const img = document.createElement("img");
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        quality
      );
    };

    img.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(
  file: File
): Promise<{ success: boolean; url?: string; detail?: string }> {
  try {
    // Automatically compress image client-side to fit within server 1MB Nginx limit
    const uploadFile = await compressImageFile(file);

    const formData = new FormData();
    formData.append("file", uploadFile);

    const res = await fetch(`${API_BASE_URL}/admin/upload`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      let finalUrl = data.url;
      if (finalUrl && finalUrl.startsWith("/")) {
        const origin = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
        finalUrl = `${origin}${finalUrl}`;
      }
      return { success: true, url: finalUrl };
    } else {
      const errText = await res.text();
      let detail = "Upload failed.";
      if (res.status === 413) {
        detail = "Image file is too large for server. Please select a smaller image.";
      } else {
        try {
          const parsed = JSON.parse(errText);
          detail = parsed.detail || detail;
        } catch {}
      }
      return { success: false, detail };
    }
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error during file upload." };
  }
}

// --- XTREAM SETTINGS CLIENT FUNCTIONS ---

export async function fetchXtreamSettings(): Promise<XtreamSettings> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/xtream`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_xtream_settings", JSON.stringify(data));
      }
      return data;
    }
  } catch {
    // API server offline fallback
  }

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("multicable_xtream_settings");
    if (local) {
      try {
        return JSON.parse(local);
      } catch {}
    }
  }

  return INITIAL_MOCK_XTREAM;
}

export async function updateXtreamSettings(
  params: XtreamSettings
): Promise<{ success: boolean; settings?: XtreamSettings; detail?: string }> {
  if (typeof window !== "undefined") {
    localStorage.setItem("multicable_xtream_settings", JSON.stringify(params));
  }

  try {
    const res = await fetch(`${API_BASE_URL}/admin/xtream`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_xtream_settings", JSON.stringify(data));
      }
      return { success: true, settings: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update Xtream settings" };
    }
  } catch {
    // Fallback offline update
    INITIAL_MOCK_XTREAM.server_url = params.server_url;
    INITIAL_MOCK_XTREAM.test_username = params.test_username;
    INITIAL_MOCK_XTREAM.test_password = params.test_password;
    INITIAL_MOCK_XTREAM.real_username = params.real_username;
    INITIAL_MOCK_XTREAM.real_password = params.real_password;
    INITIAL_MOCK_XTREAM.updated_at = new Date().toISOString();

    return { success: true, settings: { ...INITIAL_MOCK_XTREAM } };
  }
}

// --- CONTACT INFO CLIENT FUNCTIONS ---

export const INITIAL_MOCK_CONTACT_INFO: ContactInfoSettings = {
  phone_1: "",
  phone_2: "",
  email_1: "",
  email_2: "",
  address: "",
  facebook_url: "",
  twitter_url: "",
  instagram_url: "",
  youtube_url: "",
  whatsapp_number: "",
  telegram_url: "",
  linkedin_url: "",
  updated_at: "2026-03-01T00:00:00Z",
};

export async function fetchContactInfo(): Promise<ContactInfoSettings> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact-info`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_contact_info", JSON.stringify(data));
      }
      return data;
    }
  } catch {
    // API server offline fallback
  }

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("multicable_contact_info");
    if (local) {
      try {
        return JSON.parse(local);
      } catch {}
    }
  }

  return INITIAL_MOCK_CONTACT_INFO;
}

export async function updateContactInfo(
  params: ContactInfoSettings
): Promise<{ success: boolean; info?: ContactInfoSettings; detail?: string }> {
  if (typeof window !== "undefined") {
    localStorage.setItem("multicable_contact_info", JSON.stringify(params));
  }

  try {
    const res = await fetch(`${API_BASE_URL}/admin/contact-info`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_contact_info", JSON.stringify(data));
      }
      return { success: true, info: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update contact info" };
    }
  } catch {
    return { success: true, info: { ...params, updated_at: new Date().toISOString() } };
  }
}

// --- HERO SLIDES CLIENT FUNCTIONS ---

export const INITIAL_MOCK_HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: "ENTERTAINMENT IN HD",
    headline: "250+ Live Channels & On-Demand Movies, Serials & Entertainment",
    description:
      "Enjoy 250+ live TV channels and a huge library of on-demand movies, all in stunning HD. Stream your favorite shows anytime, on multiple devices, with no hidden fees and complete flexibility.",
    bg_image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
    order_num: 1,
    is_active: true,
  },
  {
    id: 2,
    badge: "SIMPLE, FLEXIBLE PLANS",
    headline: "All-in-One Entertainment at an Affordable Monthly Rate",
    description:
      "Enjoy unlimited entertainment with flexible options. Add extra devices for a low additional cost, and take advantage of special discounts and promotions.",
    bg_image:
      "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
    order_num: 2,
    is_active: true,
  },
];

export async function fetchHeroSlides(): Promise<HeroSlide[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/hero-slides`, {
      cache: "no-store",
    });
    if (res.ok) {
      const slides = await res.json();
      if (Array.isArray(slides)) return slides;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_HERO_SLIDES;
}

export async function createHeroSlide(
  params: CreateHeroSlideParams
): Promise<{ success: boolean; slide?: HeroSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/hero-slides`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create hero slide" };
    }
  } catch {
    const newSlide: HeroSlide = {
      id: Date.now(),
      badge: params.badge || "ENTERTAINMENT IN HD",
      headline: params.headline,
      description: params.description,
      bg_image: params.bg_image,
      order_num: params.order_num ?? 0,
      is_active: params.is_active ?? true,
    };
    INITIAL_MOCK_HERO_SLIDES.unshift(newSlide);
    return { success: true, slide: newSlide };
  }
}

export async function updateHeroSlide(
  slideId: number,
  params: UpdateHeroSlideParams
): Promise<{ success: boolean; slide?: HeroSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update hero slide" };
    }
  } catch {
    const slide = INITIAL_MOCK_HERO_SLIDES.find((s) => s.id === slideId);
    if (slide) {
      if (params.badge !== undefined) slide.badge = params.badge;
      if (params.headline !== undefined) slide.headline = params.headline;
      if (params.description !== undefined) slide.description = params.description;
      if (params.bg_image !== undefined) slide.bg_image = params.bg_image;
      if (params.order_num !== undefined) slide.order_num = params.order_num;
      if (params.is_active !== undefined) slide.is_active = params.is_active;
    }
    return { success: true, slide };
  }
}

export async function toggleHeroSlideStatus(
  slideId: number,
  isActive: boolean
): Promise<{ success: boolean; slide?: HeroSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to toggle status" };
    }
  } catch {
    const slide = INITIAL_MOCK_HERO_SLIDES.find((s) => s.id === slideId);
    if (slide) {
      slide.is_active = isActive;
    }
    return { success: true, slide };
  }
}

export async function deleteHeroSlide(
  slideId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete hero slide" };
    }
  } catch {
    const idx = INITIAL_MOCK_HERO_SLIDES.findIndex((s) => s.id === slideId);
    if (idx !== -1) {
      INITIAL_MOCK_HERO_SLIDES.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- ABOUT PAGE CONTENT CLIENT FUNCTIONS ---

export const INITIAL_MOCK_ABOUT_CONTENT: AboutPageContentSettings = {
  hero_title: "About Us",
  hero_bg_image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
  story_badge: "ABOUT US",
  story_title: "We Listen & Work Together for a Great Experience",
  story_p1: "At Multicable BD, we believe in creating an exceptional entertainment experience by understanding your needs and delivering reliable, high-quality streaming. Our goal is to make your viewing experience seamless, enjoyable, and convenient—whether at home or on the go.",
  story_p2: "Our mission goes beyond just delivering entertainment—we strive to connect people with what they love while maintaining quality, reliability, and innovation. With Multicable BD, every moment of streaming is designed to keep you engaged, informed, and entertained.",
  story_features_json: '["250+ Live Channels", "Multi-Device Sync", "4K Ultra HD Streaming", "7-Day Catch-up DVR", "Zero Contracts & Hidden Fees", "24/7 VIP Assistance"]',
  story_image_1: "/images/about-experience.png",
  story_image_2: "/images/blog-couple.png",
  story_price_label: "From $39.99 / month",
  stats_json: '[{"label": "HAPPY ACTIVE STREAMERS", "value": "10,000+", "icon": "👥"}, {"label": "PREMIUM LIVE CHANNELS", "value": "250+", "icon": "📺"}, {"label": "FIBRE UPTIME GUARANTEE", "value": "99.9%", "icon": "⚡"}, {"label": "CUSTOMER SUPPORT RATING", "value": "4.9/5", "icon": "⭐"}]',
  pillars_badge: "OUR PILLARS",
  pillars_title: "Built On Quality & Trust",
  pillars_subtitle: "Discover the core technology and customer-first values that power Multicable BD.",
  pillars_json: '[{"icon": "⚡", "title": "Buffer-Free Fibre Core", "description": "Engineered on ultra-low latency edge CDN servers to deliver seamless live sports and 4K streams with zero buffering."}, {"icon": "💎", "title": "Zero Hidden Fees", "description": "Honest, transparent monthly pricing with flexible cancel-anytime freedom. What you see is exactly what you pay."}, {"icon": "📱", "title": "Multi-Device Sync", "description": "Enjoy simultaneous playback across Smart TVs, Android TV, FireStick, Apple TV, iOS, and Android smartphones."}, {"icon": "🛡️", "title": "24/7 VIP Assistance", "description": "Our dedicated customer experience team is available round-the-clock via phone, live email, and instant WhatsApp support."}]',
  vod_badge: "FROM THE LIBRARY",
  vod_title: "Watch unlimited movies and series anytime with our Video on Demand service.",
  vod_bg_image: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
  vod_button_text: "Let's get started",
  testimonials_json: '[{"quote": "Multicable BD has completely changed our family TV routine! Switching from cable saved us over $100 every month, and the 4K picture clarity during live Bengali sports matches is unbelievable.", "name": "Tariqul Islam", "location": "New York, USA", "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80", "rating": 5}, {"quote": "The channel availability is insane—over 250 channels with zero buffering! The setup took less than 2 minutes on my FireStick, and their support team is extremely helpful.", "name": "Sultana Razia", "location": "London, UK", "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80", "rating": 5}, {"quote": "Having 4 simultaneous logins on the Family Platinum plan means my kids watch cartoons while I catch live news in HD. Best streaming service on the market!", "name": "Mahmud Hasan", "location": "Dhaka, Bangladesh", "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", "rating": 5}]',
  updated_at: "2026-03-01T00:00:00Z",
};

export async function fetchAboutPageContent(): Promise<AboutPageContentSettings> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/about-content`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_about_content", JSON.stringify(data));
      }
      return data;
    }
  } catch {
    // API server offline fallback
  }

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("multicable_about_content");
    if (local) {
      try {
        return JSON.parse(local);
      } catch {}
    }
  }

  return INITIAL_MOCK_ABOUT_CONTENT;
}

export async function updateAboutPageContent(
  params: AboutPageContentSettings
): Promise<{ success: boolean; content?: AboutPageContentSettings; detail?: string }> {
  if (typeof window !== "undefined") {
    localStorage.setItem("multicable_about_content", JSON.stringify(params));
  }

  try {
    const res = await fetch(`${API_BASE_URL}/admin/about-content`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_about_content", JSON.stringify(data));
      }
      return { success: true, content: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update About page content" };
    }
  } catch {
    return { success: true, content: { ...params, updated_at: new Date().toISOString() } };
  }
}

// --- TV APP CAROUSEL SLIDER CLIENT FUNCTIONS ---

export const INITIAL_MOCK_TV_APP_SLIDES: TvAppSlide[] = [
  {
    id: 1,
    title: "Live Cricket World Cup Feature",
    image_url: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1920&q=80",
    target_type: "category",
    target_value: "Sports",
    order_num: 1,
    is_active: true,
  },
  {
    id: 2,
    title: "Exclusive VOD Movies Collection",
    image_url: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=1920&q=80",
    target_type: "vod",
    target_value: "movies",
    order_num: 2,
    is_active: true,
  },
];

export async function fetchTvAppSlides(): Promise<TvAppSlide[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/tv-slides`, {
      cache: "no-store",
    });
    if (res.ok) {
      const slides = await res.json();
      if (Array.isArray(slides)) return slides;
    }
  } catch {
    // API server offline fallback
  }

  return INITIAL_MOCK_TV_APP_SLIDES;
}

export async function createTvAppSlide(
  params: CreateTvAppSlideParams
): Promise<{ success: boolean; slide?: TvAppSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/tv-slides`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to create TV app slide" };
    }
  } catch {
    const newSlide: TvAppSlide = {
      id: Date.now(),
      title: params.title,
      image_url: params.image_url,
      target_type: params.target_type || "category",
      target_value: params.target_value || "",
      order_num: params.order_num ?? 0,
      is_active: params.is_active ?? true,
    };
    INITIAL_MOCK_TV_APP_SLIDES.unshift(newSlide);
    return { success: true, slide: newSlide };
  }
}

export async function updateTvAppSlide(
  slideId: number,
  params: UpdateTvAppSlideParams
): Promise<{ success: boolean; slide?: TvAppSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update TV app slide" };
    }
  } catch {
    const slide = INITIAL_MOCK_TV_APP_SLIDES.find((s) => s.id === slideId);
    if (slide) {
      if (params.title !== undefined) slide.title = params.title;
      if (params.image_url !== undefined) slide.image_url = params.image_url;
      if (params.target_type !== undefined) slide.target_type = params.target_type;
      if (params.target_value !== undefined) slide.target_value = params.target_value;
      if (params.order_num !== undefined) slide.order_num = params.order_num;
      if (params.is_active !== undefined) slide.is_active = params.is_active;
    }
    return { success: true, slide };
  }
}

export async function toggleTvAppSlideStatus(
  slideId: number,
  isActive: boolean
): Promise<{ success: boolean; slide?: TvAppSlide; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });

    const data = await res.json();
    if (res.ok) {
      return { success: true, slide: data };
    } else {
      return { success: false, detail: data.detail || "Failed to toggle status" };
    }
  } catch {
    const slide = INITIAL_MOCK_TV_APP_SLIDES.find((s) => s.id === slideId);
    if (slide) {
      slide.is_active = isActive;
    }
    return { success: true, slide };
  }
}

export async function deleteTvAppSlide(
  slideId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      return { success: true };
    } else {
      const data = await res.json();
      return { success: false, detail: data.detail || "Failed to delete TV app slide" };
    }
  } catch {
    const idx = INITIAL_MOCK_TV_APP_SLIDES.findIndex((s) => s.id === slideId);
    if (idx !== -1) {
      INITIAL_MOCK_TV_APP_SLIDES.splice(idx, 1);
    }
    return { success: true };
  }
}

// --- TERMS & CONDITIONS CLIENT FUNCTIONS ---

export const INITIAL_MOCK_TERMS_CLAUSES: TermsClause[] = [
  { id: 1, section_num: 1, title: "Service Overview", content: "Multicable BD provides Live TV streaming services intended for personal entertainment use only.", is_alert: true, order_num: 1, is_active: true },
  { id: 2, section_num: 2, title: "Subscription & Activation", content: "Service is activated after successful payment. Subscription duration starts immediately after activation. Prices may change at any time without prior notice.", is_alert: false, order_num: 2, is_active: true },
  { id: 3, section_num: 3, title: "Free Trial", content: "We may offer a limited trial period. Once a paid subscription is activated, no refund will be provided.", is_alert: false, order_num: 3, is_active: true },
  { id: 4, section_num: 4, title: "Refund Policy", content: "All sales are final. No refunds will be issued after activation unless service was not delivered at all or technical failure occurred from our side.", is_alert: true, order_num: 4, is_active: true },
  { id: 5, section_num: 5, title: "Account Usage Policy", content: "Each subscription is limited to the allowed number of devices. Account sharing is strictly prohibited. Multiple IP access may result in suspension.", is_alert: false, order_num: 5, is_active: true },
];

export async function fetchTermsClauses(): Promise<TermsClause[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/terms`, { cache: "no-store" });
    if (res.ok) {
      const clauses = await res.json();
      if (Array.isArray(clauses)) return clauses;
    }
  } catch {}
  return INITIAL_MOCK_TERMS_CLAUSES;
}

export async function createTermsClause(params: CreateTermsClauseParams): Promise<{ success: boolean; clause?: TermsClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/terms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to create terms clause" };
  } catch {
    const newC: TermsClause = {
      id: Date.now(),
      section_num: params.section_num || 1,
      title: params.title,
      content: params.content,
      is_alert: params.is_alert ?? false,
      order_num: params.order_num ?? 0,
      is_active: params.is_active ?? true,
    };
    INITIAL_MOCK_TERMS_CLAUSES.push(newC);
    return { success: true, clause: newC };
  }
}

export async function updateTermsClause(clauseId: number, params: UpdateTermsClauseParams): Promise<{ success: boolean; clause?: TermsClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to update terms clause" };
  } catch {
    const c = INITIAL_MOCK_TERMS_CLAUSES.find((x) => x.id === clauseId);
    if (c) {
      if (params.section_num !== undefined) c.section_num = params.section_num;
      if (params.title !== undefined) c.title = params.title;
      if (params.content !== undefined) c.content = params.content;
      if (params.is_alert !== undefined) c.is_alert = params.is_alert;
      if (params.order_num !== undefined) c.order_num = params.order_num;
      if (params.is_active !== undefined) c.is_active = params.is_active;
    }
    return { success: true, clause: c };
  }
}

export async function toggleTermsClauseStatus(clauseId: number, isActive: boolean): Promise<{ success: boolean; clause?: TermsClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to toggle status" };
  } catch {
    const c = INITIAL_MOCK_TERMS_CLAUSES.find((x) => x.id === clauseId);
    if (c) c.is_active = isActive;
    return { success: true, clause: c };
  }
}

export async function deleteTermsClause(clauseId: number): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}`, { method: "DELETE" });
    if (res.ok) return { success: true };
    const data = await res.json();
    return { success: false, detail: data.detail || "Failed to delete terms clause" };
  } catch {
    const idx = INITIAL_MOCK_TERMS_CLAUSES.findIndex((x) => x.id === clauseId);
    if (idx !== -1) INITIAL_MOCK_TERMS_CLAUSES.splice(idx, 1);
    return { success: true };
  }
}

// --- PRIVACY POLICY CLIENT FUNCTIONS ---

export const INITIAL_MOCK_PRIVACY_CLAUSES: PrivacyClause[] = [
  { id: 1, section_num: 1, title: "Information We Collect", content: "When you use our service, we may collect name, phone number, email address, billing/payment info, IP address, device details, and support communication data.", order_num: 1, is_active: true },
  { id: 2, section_num: 2, title: "How We Use Information", content: "Your information is used to provide and maintain our Live TV services, process transactions, improve service performance, and send important updates.", order_num: 2, is_active: true },
  { id: 3, section_num: 3, title: "Data Protection", content: "We take reasonable technical and organizational measures to protect your data. However, no system is completely secure.", order_num: 3, is_active: true },
  { id: 4, section_num: 4, title: "Sharing of Information", content: "We do not sell or trade your personal data. We may share data with payment processors, hosting providers, and legal authorities when required.", order_num: 4, is_active: true },
];

export async function fetchPrivacyClauses(): Promise<PrivacyClause[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/privacy`, { cache: "no-store" });
    if (res.ok) {
      const clauses = await res.json();
      if (Array.isArray(clauses)) return clauses;
    }
  } catch {}
  return INITIAL_MOCK_PRIVACY_CLAUSES;
}

export async function createPrivacyClause(params: CreatePrivacyClauseParams): Promise<{ success: boolean; clause?: PrivacyClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/privacy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to create privacy clause" };
  } catch {
    const newC: PrivacyClause = {
      id: Date.now(),
      section_num: params.section_num || 1,
      title: params.title,
      content: params.content,
      order_num: params.order_num ?? 0,
      is_active: params.is_active ?? true,
    };
    INITIAL_MOCK_PRIVACY_CLAUSES.push(newC);
    return { success: true, clause: newC };
  }
}

export async function updatePrivacyClause(clauseId: number, params: UpdatePrivacyClauseParams): Promise<{ success: boolean; clause?: PrivacyClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to update privacy clause" };
  } catch {
    const c = INITIAL_MOCK_PRIVACY_CLAUSES.find((x) => x.id === clauseId);
    if (c) {
      if (params.section_num !== undefined) c.section_num = params.section_num;
      if (params.title !== undefined) c.title = params.title;
      if (params.content !== undefined) c.content = params.content;
      if (params.order_num !== undefined) c.order_num = params.order_num;
      if (params.is_active !== undefined) c.is_active = params.is_active;
    }
    return { success: true, clause: c };
  }
}

export async function togglePrivacyClauseStatus(clauseId: number, isActive: boolean): Promise<{ success: boolean; clause?: PrivacyClause; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    const data = await res.json();
    if (res.ok) return { success: true, clause: data };
    return { success: false, detail: data.detail || "Failed to toggle status" };
  } catch {
    const c = INITIAL_MOCK_PRIVACY_CLAUSES.find((x) => x.id === clauseId);
    if (c) c.is_active = isActive;
    return { success: true, clause: c };
  }
}

export async function deletePrivacyClause(clauseId: number): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}`, { method: "DELETE" });
    if (res.ok) return { success: true };
    const data = await res.json();
    return { success: false, detail: data.detail || "Failed to delete privacy clause" };
  } catch {
    const idx = INITIAL_MOCK_PRIVACY_CLAUSES.findIndex((x) => x.id === clauseId);
    if (idx !== -1) INITIAL_MOCK_PRIVACY_CLAUSES.splice(idx, 1);
    return { success: true };
  }
}

// --- MOVIES & SERIES PAGE CONTENT CLIENT FUNCTIONS ---

export const INITIAL_MOCK_MOVIES_CONTENT: MoviesPageContentSettings = {
  hero_title: "Movies & Series",
  hero_bg_image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
  services_badge: "OUR SERVICES",
  services_title: "Movies & Series On Demand",
  services_cards_json: '[{"title": "Movies On Demand", "description": "Access thousands of blockbuster and classic movies anytime with our on-demand streaming service."}, {"title": "TV Series On Demand", "description": "Binge-watch popular TV shows and complete seasons with pause, rewind, and resume features."}, {"title": "Kids & Family", "description": "Safe and entertaining on-demand content for kids and the whole family to enjoy together."}, {"title": "Premium On Demand", "description": "Enjoy exclusive and premium movies and series in HD and 4K quality whenever you want."}]',
  facility_badge: "OUR FACILITY",
  facility_title: "The Best On-Demand Experience for Movies & Series",
  facility_description: "Enjoy complete freedom with our Movies & Series On Demand platform. Watch what you want, when you want, with stunning picture quality and full playback control.",
  facility_features_json: '[{"title": "Unlimited On-Demand Library", "description": "Access a massive collection of movies and TV series, including new releases and all-time favorites, available anytime."}, {"title": "Full Playback Control", "description": "Pause, rewind, fast-forward, or resume watching from where you left off — total control over your viewing experience."}, {"title": "Cinema-Quality Viewing", "description": "Experience movies and series in Full HD and 4K quality for an immersive, theater-like experience at home."}]',
  facility_image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80",
  facility_price_tag: "$39.99 PER MONTH",
  vod_badge: "FROM THE LIBRARY",
  vod_title: "Watch unlimited movies and series anytime with our Video on Demand service.",
  vod_bg_image: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
  vod_button_text: "Let's get started",
  updated_at: "2026-03-01T00:00:00Z",
};

export async function activateFreeTrialSubscription(params: {
  customer_email: string;
  customer_name: string;
  plan_id: number;
}): Promise<{ success: boolean; subscription_id?: number; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/payments/free-trial/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) {
      return { success: true, subscription_id: data.subscription_id, message: data.message };
    } else {
      return { success: false, message: data.detail || "Failed to activate free trial" };
    }
  } catch (err: any) {
    return { success: false, message: err?.message || "Network error" };
  }
}

export async function fetchMoviesPageContent(): Promise<MoviesPageContentSettings> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/movies-content`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_movies_content", JSON.stringify(data));
      }
      return data;
    }
  } catch {
    // API server offline fallback
  }

  if (typeof window !== "undefined") {
    const local = localStorage.getItem("multicable_movies_content");
    if (local) {
      try {
        return JSON.parse(local);
      } catch {}
    }
  }

  return INITIAL_MOCK_MOVIES_CONTENT;
}

export async function updateMoviesPageContent(
  params: MoviesPageContentSettings
): Promise<{ success: boolean; content?: MoviesPageContentSettings; detail?: string }> {
  if (typeof window !== "undefined") {
    localStorage.setItem("multicable_movies_content", JSON.stringify(params));
  }

  try {
    const res = await fetch(`${API_BASE_URL}/admin/movies-content`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (res.ok) {
      if (typeof window !== "undefined") {
        localStorage.setItem("multicable_movies_content", JSON.stringify(data));
      }
      return { success: true, content: data };
    } else {
      return { success: false, detail: data.detail || "Failed to update Movies page content" };
    }
  } catch {
    return { success: true, content: { ...params, updated_at: new Date().toISOString() } };
  }
}

// --- USER ACTIVE SUBSCRIPTION & DEVICE ALLOWANCE API CLIENT FUNCTION ---

export async function fetchUserActiveSubscription(email: string): Promise<UserSubscriptionStatus | null> {
  if (!email || !email.trim()) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me/subscription?email=${encodeURIComponent(email.trim())}`, {
      cache: "no-store",
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Server offline fallback
  }
  return null;
}

export async function sendDeviceHeartbeat(params: {
  email: string;
  device_id: string;
  device_name?: string;
  device_type?: string;
}): Promise<DeviceHeartbeatResponse | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me/device-heartbeat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {}
  return null;
}

export async function fetchUserActiveDevices(email: string): Promise<UserDeviceItem[]> {
  if (!email || !email.trim()) return [];
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me/active-devices?email=${encodeURIComponent(email.trim())}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch {}
  return [];
}

export async function disconnectUserDevice(email: string, deviceId: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/auth/me/active-devices?email=${encodeURIComponent(email.trim())}&device_id=${encodeURIComponent(deviceId)}`,
      { method: "DELETE" }
    );
    return res.ok;
  } catch {
    return false;
  }
}

// --- RESELLERS & CLIENTS API CLIENT FUNCTIONS ---

export interface AdminReseller {
  id: number;
  name: string;
  email: string;
  phone?: string;
  credits_balance: number;
  tier: string;
  commission_rate: number;
  active_sub_clients: number;
  is_active: boolean;
  created_at?: string;
}

export interface CreateResellerParams {
  name: string;
  email: string;
  phone?: string;
  credits_balance?: number;
  tier?: string;
  commission_rate?: number;
  is_active?: boolean;
}

export interface UpdateResellerParams {
  name?: string;
  email?: string;
  phone?: string;
  credits_balance?: number;
  tier?: string;
  commission_rate?: number;
  is_active?: boolean;
}

export interface ResellerClientLine {
  id: number;
  reseller_id: number;
  reseller_name: string;
  client_name: string;
  client_email: string;
  plan_name: string;
  xtream_username: string;
  max_connections: number;
  status: string;
  is_active: boolean;
  expires_at?: string;
  created_at?: string;
}

export interface CreateResellerClientParams {
  reseller_id: number;
  client_name: string;
  client_email: string;
  plan_name?: string;
  xtream_username: string;
  max_connections?: number;
  duration_months?: number;
}

export async function fetchAdminResellers(): Promise<AdminReseller[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch {}
  return [];
}

export async function createAdminReseller(
  params: CreateResellerParams
): Promise<{ success: boolean; reseller?: AdminReseller; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, reseller: data };
    return { success: false, detail: data.detail || "Failed to create reseller." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}

export async function updateAdminReseller(
  resellerId: number,
  params: UpdateResellerParams
): Promise<{ success: boolean; reseller?: AdminReseller; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/${resellerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, reseller: data };
    return { success: false, detail: data.detail || "Failed to update reseller." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}

export async function topUpResellerCredits(
  resellerId: number,
  amount: number,
  action: "add" | "deduct" = "add"
): Promise<{ success: boolean; reseller?: AdminReseller; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/${resellerId}/credits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, action }),
    });
    const data = await res.json();
    if (res.ok) return { success: true, reseller: data };
    return { success: false, detail: data.detail || "Failed to update reseller credits." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}

export async function toggleResellerStatus(
  resellerId: number
): Promise<{ success: boolean; reseller?: AdminReseller; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/${resellerId}/status`, {
      method: "PATCH",
    });
    const data = await res.json();
    if (res.ok) return { success: true, reseller: data };
    return { success: false, detail: data.detail || "Failed to toggle reseller status." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}

export async function deleteAdminReseller(
  resellerId: number
): Promise<{ success: boolean; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/${resellerId}`, {
      method: "DELETE",
    });
    if (res.ok) return { success: true };
    const data = await res.json();
    return { success: false, detail: data.detail || "Failed to delete reseller." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}

export async function fetchResellerClients(): Promise<ResellerClientLine[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/clients`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch {}
  return [];
}

export async function createResellerClient(
  params: CreateResellerClientParams
): Promise<{ success: boolean; client?: ResellerClientLine; detail?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/resellers/clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (res.ok) return { success: true, client: data };
    return { success: false, detail: data.detail || "Failed to create sub-client line." };
  } catch (err: any) {
    return { success: false, detail: err?.message || "Network error." };
  }
}
