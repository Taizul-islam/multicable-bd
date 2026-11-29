(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/config/siteConfig.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "siteConfig",
    ()=>siteConfig
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
// ==========================================
// ENVIRONMENT FLAVOR SWITCH: "dev" or "live"
// ==========================================
// Change this to "live" when deploying to production, or "dev" for local testing.
const CURRENT_ENVIRONMENT = "dev";
const API_ENDPOINTS = {
    dev: "http://localhost:8000/api/v1",
    live: "https://backend.multicablebd.com/api/v1"
};
const SITE_DOMAINS = {
    dev: "http://localhost:3000",
    live: "https://multicablebd.com"
};
const siteConfig = {
    name: "Multicable BD",
    tagline: "Digital Streaming & IPTV Service",
    environment: CURRENT_ENVIRONMENT,
    domain: SITE_DOMAINS[CURRENT_ENVIRONMENT].replace(/\/$/, ""),
    apiUrl: API_ENDPOINTS[CURRENT_ENVIRONMENT].replace(/\/$/, ""),
    payment: {
        paypalClientId: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "BAAlX6DOYwM-Po5tIczUvtNzfuKPW_sGvtquCgXmqCrLkd1CWBB4tMxsw-sOvCHF_AnxPTQOnzetX577kg",
        currency: "USD",
        currencySymbol: "$",
        activationFee: 1.0,
        merchantFeeRate: 0.03
    },
    contact: {
        email: "multicablebd@gmail.com",
        supportEmail: "info@multicablebd.com",
        phonePrimary: "+1 (929) 739-6602",
        phoneSecondary: "+880 1316-433661",
        whatsapp: "+880 1316-433661",
        telegramUrl: "https://t.me/multicablebd",
        address: "Dhaka, Bangladesh"
    },
    app: {
        firestickDownloaderCode: "279410",
        playStoreUrl: "https://play.google.com/store/apps/details?id=com.multicablebd.user",
        androidApkUrl: "https://multicablebd.com/downloads/multicable-v2.4.1.apk"
    },
    storageKeys: {
        cart: "tbox_cart",
        user: "tbox_user",
        aboutContent: "multicable_about_content",
        moviesContent: "multicable_movies_content"
    },
    media: {
        logo: "/images/hero-billboard.png",
        defaultHeroBg: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
        defaultFamilyBg: "/images/who-we-are-family.png"
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/adminApi.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_MOCK_ABOUT_CONTENT",
    ()=>INITIAL_MOCK_ABOUT_CONTENT,
    "INITIAL_MOCK_APP_RELEASES",
    ()=>INITIAL_MOCK_APP_RELEASES,
    "INITIAL_MOCK_BLOG_POSTS",
    ()=>INITIAL_MOCK_BLOG_POSTS,
    "INITIAL_MOCK_CONTACT_INFO",
    ()=>INITIAL_MOCK_CONTACT_INFO,
    "INITIAL_MOCK_CONTACT_MESSAGES",
    ()=>INITIAL_MOCK_CONTACT_MESSAGES,
    "INITIAL_MOCK_COUPONS",
    ()=>INITIAL_MOCK_COUPONS,
    "INITIAL_MOCK_DEVICES",
    ()=>INITIAL_MOCK_DEVICES,
    "INITIAL_MOCK_FAQS",
    ()=>INITIAL_MOCK_FAQS,
    "INITIAL_MOCK_HERO_SLIDES",
    ()=>INITIAL_MOCK_HERO_SLIDES,
    "INITIAL_MOCK_MOVIES_CONTENT",
    ()=>INITIAL_MOCK_MOVIES_CONTENT,
    "INITIAL_MOCK_PLANS",
    ()=>INITIAL_MOCK_PLANS,
    "INITIAL_MOCK_PRIVACY_CLAUSES",
    ()=>INITIAL_MOCK_PRIVACY_CLAUSES,
    "INITIAL_MOCK_SUBSCRIPTIONS",
    ()=>INITIAL_MOCK_SUBSCRIPTIONS,
    "INITIAL_MOCK_TERMS_CLAUSES",
    ()=>INITIAL_MOCK_TERMS_CLAUSES,
    "INITIAL_MOCK_TV_APP_SLIDES",
    ()=>INITIAL_MOCK_TV_APP_SLIDES,
    "INITIAL_MOCK_USERS",
    ()=>INITIAL_MOCK_USERS,
    "INITIAL_MOCK_XTREAM",
    ()=>INITIAL_MOCK_XTREAM,
    "activateFreeTrialSubscription",
    ()=>activateFreeTrialSubscription,
    "approveSubscription",
    ()=>approveSubscription,
    "assignUserSubscription",
    ()=>assignUserSubscription,
    "createAdminCoupon",
    ()=>createAdminCoupon,
    "createAdminPlan",
    ()=>createAdminPlan,
    "createAdminUser",
    ()=>createAdminUser,
    "createAppRelease",
    ()=>createAppRelease,
    "createBlogPost",
    ()=>createBlogPost,
    "createFaq",
    ()=>createFaq,
    "createHeroSlide",
    ()=>createHeroSlide,
    "createPrivacyClause",
    ()=>createPrivacyClause,
    "createSupportedDevice",
    ()=>createSupportedDevice,
    "createTermsClause",
    ()=>createTermsClause,
    "createTvAppSlide",
    ()=>createTvAppSlide,
    "deleteAdminCoupon",
    ()=>deleteAdminCoupon,
    "deleteAdminPlan",
    ()=>deleteAdminPlan,
    "deleteAdminUser",
    ()=>deleteAdminUser,
    "deleteAppRelease",
    ()=>deleteAppRelease,
    "deleteBlogPost",
    ()=>deleteBlogPost,
    "deleteContactMessage",
    ()=>deleteContactMessage,
    "deleteFaq",
    ()=>deleteFaq,
    "deleteHeroSlide",
    ()=>deleteHeroSlide,
    "deletePrivacyClause",
    ()=>deletePrivacyClause,
    "deleteSupportedDevice",
    ()=>deleteSupportedDevice,
    "deleteTermsClause",
    ()=>deleteTermsClause,
    "deleteTvAppSlide",
    ()=>deleteTvAppSlide,
    "disconnectUserDevice",
    ()=>disconnectUserDevice,
    "fetchAboutPageContent",
    ()=>fetchAboutPageContent,
    "fetchAdminCoupons",
    ()=>fetchAdminCoupons,
    "fetchAdminPlans",
    ()=>fetchAdminPlans,
    "fetchAdminStats",
    ()=>fetchAdminStats,
    "fetchAdminSubscriptions",
    ()=>fetchAdminSubscriptions,
    "fetchAdminUsers",
    ()=>fetchAdminUsers,
    "fetchAppReleases",
    ()=>fetchAppReleases,
    "fetchBlogPostBySlug",
    ()=>fetchBlogPostBySlug,
    "fetchBlogPosts",
    ()=>fetchBlogPosts,
    "fetchContactInfo",
    ()=>fetchContactInfo,
    "fetchContactMessages",
    ()=>fetchContactMessages,
    "fetchFaqs",
    ()=>fetchFaqs,
    "fetchHeroSlides",
    ()=>fetchHeroSlides,
    "fetchMoviesPageContent",
    ()=>fetchMoviesPageContent,
    "fetchPendingSubscriptions",
    ()=>fetchPendingSubscriptions,
    "fetchPrivacyClauses",
    ()=>fetchPrivacyClauses,
    "fetchSupportedDevices",
    ()=>fetchSupportedDevices,
    "fetchTermsClauses",
    ()=>fetchTermsClauses,
    "fetchTvAppSlides",
    ()=>fetchTvAppSlides,
    "fetchUserActiveDevices",
    ()=>fetchUserActiveDevices,
    "fetchUserActiveSubscription",
    ()=>fetchUserActiveSubscription,
    "fetchXtreamSettings",
    ()=>fetchXtreamSettings,
    "rejectSubscription",
    ()=>rejectSubscription,
    "sendContactMessage",
    ()=>sendContactMessage,
    "sendDeviceHeartbeat",
    ()=>sendDeviceHeartbeat,
    "toggleAdminCouponStatus",
    ()=>toggleAdminCouponStatus,
    "toggleAppReleaseStatus",
    ()=>toggleAppReleaseStatus,
    "toggleBlogPostStatus",
    ()=>toggleBlogPostStatus,
    "toggleDeviceStatus",
    ()=>toggleDeviceStatus,
    "toggleFaqStatus",
    ()=>toggleFaqStatus,
    "toggleHeroSlideStatus",
    ()=>toggleHeroSlideStatus,
    "togglePrivacyClauseStatus",
    ()=>togglePrivacyClauseStatus,
    "toggleTermsClauseStatus",
    ()=>toggleTermsClauseStatus,
    "toggleTvAppSlideStatus",
    ()=>toggleTvAppSlideStatus,
    "updateAboutPageContent",
    ()=>updateAboutPageContent,
    "updateAdminCoupon",
    ()=>updateAdminCoupon,
    "updateAdminPlan",
    ()=>updateAdminPlan,
    "updateAdminUser",
    ()=>updateAdminUser,
    "updateAdminUserStatus",
    ()=>updateAdminUserStatus,
    "updateAppRelease",
    ()=>updateAppRelease,
    "updateBlogPost",
    ()=>updateBlogPost,
    "updateContactInfo",
    ()=>updateContactInfo,
    "updateFaq",
    ()=>updateFaq,
    "updateHeroSlide",
    ()=>updateHeroSlide,
    "updateMessageStatus",
    ()=>updateMessageStatus,
    "updateMoviesPageContent",
    ()=>updateMoviesPageContent,
    "updatePrivacyClause",
    ()=>updatePrivacyClause,
    "updateSupportedDevice",
    ()=>updateSupportedDevice,
    "updateTermsClause",
    ()=>updateTermsClause,
    "updateTvAppSlide",
    ()=>updateTvAppSlide,
    "updateXtreamSettings",
    ()=>updateXtreamSettings,
    "uploadImageFile",
    ()=>uploadImageFile
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$siteConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/siteConfig.ts [app-client] (ecmascript)");
;
const API_BASE_URL = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$siteConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["siteConfig"].apiUrl;
const INITIAL_MOCK_XTREAM = {
    server_url: "",
    test_username: "",
    test_password: "",
    real_username: "",
    real_password: "",
    updated_at: "2026-03-01T00:00:00Z"
};
const INITIAL_MOCK_DEVICES = [];
const INITIAL_MOCK_APP_RELEASES = [];
const INITIAL_MOCK_FAQS = [];
const INITIAL_MOCK_BLOG_POSTS = [];
const INITIAL_MOCK_CONTACT_MESSAGES = [];
const INITIAL_MOCK_COUPONS = [];
const INITIAL_MOCK_PLANS = [];
const INITIAL_MOCK_SUBSCRIPTIONS = [];
const INITIAL_MOCK_USERS = [];
async function fetchAdminStats() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/stats`);
        if (res.ok) {
            return await res.json();
        }
    } catch  {
    // API server offline fallback
    }
    return {
        total_users: INITIAL_MOCK_USERS.length,
        active_users: INITIAL_MOCK_USERS.filter((u)=>u.is_active).length,
        admin_users: INITIAL_MOCK_USERS.filter((u)=>u.is_admin).length,
        total_subscriptions: INITIAL_MOCK_SUBSCRIPTIONS.length + 139,
        active_services: INITIAL_MOCK_SUBSCRIPTIONS.length + 125,
        monthly_revenue: 5490.00,
        system_status: "Operational"
    };
}
async function fetchAdminUsers() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users`, {
            cache: "no-store"
        });
        if (res.ok) {
            const users = await res.json();
            if (Array.isArray(users)) return users;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_USERS;
}
async function createAdminUser(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                user: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to create user"
            };
        }
    } catch  {
        // Fallback offline mock creation
        const newUser = {
            id: Date.now(),
            name: params.name,
            email: params.email,
            phone: params.phone,
            provider: "email",
            is_active: params.is_active,
            is_admin: params.is_admin,
            created_at: new Date().toISOString(),
            planName: "Starter Pack (1 Device)",
            devicesCount: 1
        };
        INITIAL_MOCK_USERS.unshift(newUser);
        return {
            success: true,
            user: newUser
        };
    }
}
async function updateAdminUser(userId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                user: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to update user"
            };
        }
    } catch  {
        // Fallback offline mock update
        const existing = INITIAL_MOCK_USERS.find((u)=>u.id === userId);
        if (existing) {
            if (params.name !== undefined) existing.name = params.name;
            if (params.email !== undefined) existing.email = params.email;
            if (params.phone !== undefined) existing.phone = params.phone;
            if (params.is_active !== undefined) existing.is_active = params.is_active;
            if (params.is_admin !== undefined) existing.is_admin = params.is_admin;
            return {
                success: true,
                user: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            message: "User not found"
        };
    }
}
async function updateAdminUserStatus(userId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        if (res.ok) {
            const updatedUser = await res.json();
            return {
                success: true,
                user: updatedUser
            };
        }
    } catch  {
    // Fallback mode
    }
    const existing = INITIAL_MOCK_USERS.find((u)=>u.id === userId);
    if (existing) {
        if (params.is_active !== undefined) existing.is_active = params.is_active;
        if (params.is_admin !== undefined) existing.is_admin = params.is_admin;
        return {
            success: true,
            user: {
                ...existing
            }
        };
    }
    return {
        success: false,
        message: "User not found"
    };
}
async function deleteAdminUser(userId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                message: data.detail || "Failed to delete user"
            };
        }
    } catch  {
        // Fallback offline mock delete
        const idx = INITIAL_MOCK_USERS.findIndex((u)=>u.id === userId);
        if (idx !== -1) {
            INITIAL_MOCK_USERS.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchAdminPlans() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/plans`, {
            cache: "no-store"
        });
        if (res.ok) {
            const plans = await res.json();
            if (Array.isArray(plans)) return plans;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_PLANS;
}
async function createAdminPlan(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/plans`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                plan: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to create plan"
            };
        }
    } catch  {
        // Fallback offline mock plan creation
        const newPlan = {
            id: Date.now(),
            name: params.name,
            price: params.price,
            devices_count: params.devices_count,
            duration_months: params.duration_months || 1,
            description: params.description,
            is_popular: params.is_popular || false,
            active_subscribers: 0,
            trial_days: params.trial_days || 0,
            features: params.features || [
                "Simultaneous Streaming",
                "24/7 Support"
            ]
        };
        INITIAL_MOCK_PLANS.unshift(newPlan);
        return {
            success: true,
            plan: newPlan
        };
    }
}
async function updateAdminPlan(planId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                plan: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to update plan"
            };
        }
    } catch  {
        // Fallback offline mock update
        const existing = INITIAL_MOCK_PLANS.find((p)=>p.id === planId);
        if (existing) {
            if (params.name !== undefined) existing.name = params.name;
            if (params.price !== undefined) existing.price = params.price;
            if (params.devices_count !== undefined) existing.devices_count = params.devices_count;
            if (params.duration_months !== undefined) existing.duration_months = params.duration_months;
            if (params.description !== undefined) existing.description = params.description;
            if (params.is_popular !== undefined) existing.is_popular = params.is_popular;
            if (params.trial_days !== undefined) existing.trial_days = params.trial_days;
            if (params.features !== undefined) existing.features = params.features;
            return {
                success: true,
                plan: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            message: "Plan not found"
        };
    }
}
async function deleteAdminPlan(planId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                message: data.detail || "Failed to delete plan"
            };
        }
    } catch  {
        // Fallback offline mock delete
        const idx = INITIAL_MOCK_PLANS.findIndex((p)=>p.id === planId);
        if (idx !== -1) {
            INITIAL_MOCK_PLANS.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchAdminSubscriptions() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/subscriptions`, {
            cache: "no-store"
        });
        if (res.ok) {
            const subs = await res.json();
            if (Array.isArray(subs)) return subs;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_SUBSCRIPTIONS;
}
async function fetchPendingSubscriptions() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/subscriptions/pending`, {
            cache: "no-store"
        });
        if (res.ok) {
            const subs = await res.json();
            if (Array.isArray(subs)) return subs;
        }
    } catch  {}
    return [];
}
async function approveSubscription(subId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/subscriptions/${subId}/approve`, {
            method: "POST"
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                subscription: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to approve subscription"
            };
        }
    } catch (err) {
        return {
            success: false,
            message: err?.message || "Network error"
        };
    }
}
async function rejectSubscription(subId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/subscriptions/${subId}/reject`, {
            method: "POST"
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to reject subscription"
            };
        }
    } catch (err) {
        return {
            success: false,
            message: err?.message || "Network error"
        };
    }
}
async function assignUserSubscription(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/subscriptions/assign`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                subscription: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to assign subscription"
            };
        }
    } catch  {
        // Fallback offline mock assignment
        const plan = INITIAL_MOCK_PLANS.find((p)=>p.id === params.plan_id) || INITIAL_MOCK_PLANS[0];
        const user = INITIAL_MOCK_USERS.find((u)=>u.id === params.user_id) || INITIAL_MOCK_USERS[0];
        const now = new Date();
        const expiry = new Date();
        expiry.setMonth(expiry.getMonth() + (params.duration_months || 1));
        const newSub = {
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
            is_active: true
        };
        INITIAL_MOCK_SUBSCRIPTIONS.unshift(newSub);
        if (plan.active_subscribers !== undefined) plan.active_subscribers += 1;
        return {
            success: true,
            subscription: newSub
        };
    }
}
async function fetchAdminCoupons() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/coupons`, {
            cache: "no-store"
        });
        if (res.ok) {
            const coupons = await res.json();
            if (Array.isArray(coupons)) return coupons;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_COUPONS;
}
async function createAdminCoupon(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/coupons`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                coupon: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to create coupon"
            };
        }
    } catch  {
        // Fallback offline creation
        const newCoupon = {
            id: Date.now(),
            code: params.code.trim().toUpperCase(),
            discount_type: params.discount_type,
            discount_amount: params.discount_amount,
            label: params.label,
            is_active: params.is_active ?? true,
            usage_count: 0,
            expires_at: params.expires_at || "2026-12-31T23:59:59Z",
            created_at: new Date().toISOString()
        };
        INITIAL_MOCK_COUPONS.unshift(newCoupon);
        return {
            success: true,
            coupon: newCoupon
        };
    }
}
async function updateAdminCoupon(couponId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                coupon: data
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to update coupon"
            };
        }
    } catch  {
        // Fallback offline update
        const existing = INITIAL_MOCK_COUPONS.find((c)=>c.id === couponId);
        if (existing) {
            if (params.code !== undefined) existing.code = params.code.trim().toUpperCase();
            if (params.discount_type !== undefined) existing.discount_type = params.discount_type;
            if (params.discount_amount !== undefined) existing.discount_amount = params.discount_amount;
            if (params.label !== undefined) existing.label = params.label;
            if (params.is_active !== undefined) existing.is_active = params.is_active;
            if (params.expires_at !== undefined) existing.expires_at = params.expires_at;
            return {
                success: true,
                coupon: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            message: "Coupon not found"
        };
    }
}
async function toggleAdminCouponStatus(couponId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                coupon: data
            };
        }
    } catch  {
    // Fallback offline toggle
    }
    const existing = INITIAL_MOCK_COUPONS.find((c)=>c.id === couponId);
    if (existing) {
        existing.is_active = isActive;
        return {
            success: true,
            coupon: {
                ...existing
            }
        };
    }
    return {
        success: false,
        message: "Coupon not found"
    };
}
async function deleteAdminCoupon(couponId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                message: data.detail || "Failed to delete coupon"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_COUPONS.findIndex((c)=>c.id === couponId);
        if (idx !== -1) {
            INITIAL_MOCK_COUPONS.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchContactMessages() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact`, {
            cache: "no-store"
        });
        if (res.ok) {
            const msgs = await res.json();
            if (Array.isArray(msgs)) return msgs;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_CONTACT_MESSAGES;
}
async function sendContactMessage(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                message: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to send message"
            };
        }
    } catch  {
        // Fallback offline mock message
        const newMsg = {
            id: Date.now(),
            name: params.name,
            email: params.email,
            phone: params.phone,
            subject: params.subject,
            message: params.message,
            status: "Unread",
            created_at: new Date().toISOString()
        };
        INITIAL_MOCK_CONTACT_MESSAGES.unshift(newMsg);
        return {
            success: true,
            message: newMsg
        };
    }
}
async function updateMessageStatus(msgId, status) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact/${msgId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                message: data
            };
        }
    } catch  {
    // Fallback offline update
    }
    const existing = INITIAL_MOCK_CONTACT_MESSAGES.find((m)=>m.id === msgId);
    if (existing) {
        existing.status = status;
        return {
            success: true,
            message: {
                ...existing
            }
        };
    }
    return {
        success: false,
        detail: "Message not found"
    };
}
async function deleteContactMessage(msgId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact/${msgId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete message"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_CONTACT_MESSAGES.findIndex((m)=>m.id === msgId);
        if (idx !== -1) {
            INITIAL_MOCK_CONTACT_MESSAGES.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchBlogPosts() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog`, {
            cache: "no-store"
        });
        if (res.ok) {
            const posts = await res.json();
            if (Array.isArray(posts)) return posts;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_BLOG_POSTS;
}
async function fetchBlogPostBySlug(slug) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog/${slug}`, {
            cache: "no-store"
        });
        if (res.ok) {
            return await res.json();
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_BLOG_POSTS.find((p)=>p.slug === slug) || null;
}
async function createBlogPost(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                post: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create blog post"
            };
        }
    } catch  {
        // Fallback offline creation
        const cleanTitle = params.title.trim();
        const cleanSlug = params.slug && params.slug.trim() ? params.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") : cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const now = new Date();
        const months = [
            "JAN",
            "FEB",
            "MAR",
            "APR",
            "MAY",
            "JUN",
            "JUL",
            "AUG",
            "SEP",
            "OCT",
            "NOV",
            "DEC"
        ];
        const dateStr = `${months[now.getMonth()]}, ${now.getDate().toString().padStart(2, "0")} ${now.getFullYear()}`;
        const newPost = {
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
            created_at: now.toISOString()
        };
        INITIAL_MOCK_BLOG_POSTS.unshift(newPost);
        return {
            success: true,
            post: newPost
        };
    }
}
async function updateBlogPost(postId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                post: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update blog post"
            };
        }
    } catch  {
        // Fallback offline update
        const existing = INITIAL_MOCK_BLOG_POSTS.find((p)=>p.id === postId);
        if (existing) {
            if (params.title !== undefined) existing.title = params.title;
            if (params.slug !== undefined) existing.slug = params.slug;
            if (params.author !== undefined) existing.author = params.author;
            if (params.category !== undefined) existing.category = params.category;
            if (params.image !== undefined) existing.image = params.image;
            if (params.excerpt !== undefined) existing.excerpt = params.excerpt;
            if (params.content !== undefined) existing.content = params.content;
            if (params.is_published !== undefined) existing.is_published = params.is_published;
            return {
                success: true,
                post: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            detail: "Blog Post not found"
        };
    }
}
async function toggleBlogPostStatus(postId, isPublished) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_published: isPublished
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                post: data
            };
        }
    } catch  {
    // Fallback offline toggle
    }
    const existing = INITIAL_MOCK_BLOG_POSTS.find((p)=>p.id === postId);
    if (existing) {
        existing.is_published = isPublished;
        return {
            success: true,
            post: {
                ...existing
            }
        };
    }
    return {
        success: false,
        detail: "Blog Post not found"
    };
}
async function deleteBlogPost(postId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/blog/${postId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete blog post"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_BLOG_POSTS.findIndex((p)=>p.id === postId);
        if (idx !== -1) {
            INITIAL_MOCK_BLOG_POSTS.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchFaqs() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/faq`, {
            cache: "no-store"
        });
        if (res.ok) {
            const faqs = await res.json();
            if (Array.isArray(faqs)) return faqs;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_FAQS;
}
async function createFaq(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/faq`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                faq: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create FAQ"
            };
        }
    } catch  {
        // Fallback offline creation
        const newFaq = {
            id: Date.now(),
            question: params.question.trim(),
            answer: params.answer.trim(),
            category: params.category || "General",
            order_num: params.order_num || INITIAL_MOCK_FAQS.length + 1,
            is_active: params.is_active ?? true,
            created_at: new Date().toISOString()
        };
        INITIAL_MOCK_FAQS.push(newFaq);
        return {
            success: true,
            faq: newFaq
        };
    }
}
async function updateFaq(faqId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                faq: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update FAQ"
            };
        }
    } catch  {
        // Fallback offline update
        const existing = INITIAL_MOCK_FAQS.find((f)=>f.id === faqId);
        if (existing) {
            if (params.question !== undefined) existing.question = params.question;
            if (params.answer !== undefined) existing.answer = params.answer;
            if (params.category !== undefined) existing.category = params.category;
            if (params.order_num !== undefined) existing.order_num = params.order_num;
            if (params.is_active !== undefined) existing.is_active = params.is_active;
            return {
                success: true,
                faq: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            detail: "FAQ not found"
        };
    }
}
async function toggleFaqStatus(faqId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                faq: data
            };
        }
    } catch  {
    // Fallback offline toggle
    }
    const existing = INITIAL_MOCK_FAQS.find((f)=>f.id === faqId);
    if (existing) {
        existing.is_active = isActive;
        return {
            success: true,
            faq: {
                ...existing
            }
        };
    }
    return {
        success: false,
        detail: "FAQ not found"
    };
}
async function deleteFaq(faqId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/faq/${faqId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete FAQ"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_FAQS.findIndex((f)=>f.id === faqId);
        if (idx !== -1) {
            INITIAL_MOCK_FAQS.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchAppReleases() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/apps`, {
            cache: "no-store"
        });
        if (res.ok) {
            const apps = await res.json();
            if (Array.isArray(apps)) return apps;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_APP_RELEASES;
}
async function createAppRelease(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/apps`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                app: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create app release"
            };
        }
    } catch  {
        // Fallback offline creation
        const newApp = {
            id: Date.now(),
            platform: params.platform.trim(),
            version: params.version.trim(),
            download_url: params.download_url.trim(),
            downloader_code: params.downloader_code || null,
            file_size: params.file_size || null,
            notes: params.notes || null,
            downloads_count: 0,
            is_active: params.is_active ?? true,
            created_at: new Date().toISOString()
        };
        INITIAL_MOCK_APP_RELEASES.unshift(newApp);
        return {
            success: true,
            app: newApp
        };
    }
}
async function updateAppRelease(appId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                app: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update app release"
            };
        }
    } catch  {
        // Fallback offline update
        const existing = INITIAL_MOCK_APP_RELEASES.find((a)=>a.id === appId);
        if (existing) {
            if (params.platform !== undefined) existing.platform = params.platform;
            if (params.version !== undefined) existing.version = params.version;
            if (params.download_url !== undefined) existing.download_url = params.download_url;
            if (params.downloader_code !== undefined) existing.downloader_code = params.downloader_code;
            if (params.file_size !== undefined) existing.file_size = params.file_size;
            if (params.notes !== undefined) existing.notes = params.notes;
            if (params.is_active !== undefined) existing.is_active = params.is_active;
            return {
                success: true,
                app: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            detail: "App release not found"
        };
    }
}
async function toggleAppReleaseStatus(appId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                app: data
            };
        }
    } catch  {
    // Fallback offline toggle
    }
    const existing = INITIAL_MOCK_APP_RELEASES.find((a)=>a.id === appId);
    if (existing) {
        existing.is_active = isActive;
        return {
            success: true,
            app: {
                ...existing
            }
        };
    }
    return {
        success: false,
        detail: "App release not found"
    };
}
async function deleteAppRelease(appId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/apps/${appId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete app release"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_APP_RELEASES.findIndex((a)=>a.id === appId);
        if (idx !== -1) {
            INITIAL_MOCK_APP_RELEASES.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function fetchSupportedDevices() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/devices`, {
            cache: "no-store"
        });
        if (res.ok) {
            const devices = await res.json();
            if (Array.isArray(devices)) return devices;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_DEVICES;
}
async function createSupportedDevice(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/devices`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                device: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create supported device"
            };
        }
    } catch  {
        // Fallback offline creation
        const newDevice = {
            id: Date.now(),
            name: params.name.trim(),
            category: params.category || "Smart TV",
            image_url: params.image_url || null,
            is_tbox: params.is_tbox ?? false,
            description: params.description || null,
            is_active: params.is_active ?? true,
            order_num: INITIAL_MOCK_DEVICES.length + 1,
            created_at: new Date().toISOString()
        };
        INITIAL_MOCK_DEVICES.push(newDevice);
        return {
            success: true,
            device: newDevice
        };
    }
}
async function updateSupportedDevice(deviceId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                device: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update device"
            };
        }
    } catch  {
        // Fallback offline update
        const existing = INITIAL_MOCK_DEVICES.find((d)=>d.id === deviceId);
        if (existing) {
            if (params.name !== undefined) existing.name = params.name;
            if (params.category !== undefined) existing.category = params.category;
            if (params.image_url !== undefined) existing.image_url = params.image_url;
            if (params.is_tbox !== undefined) existing.is_tbox = params.is_tbox;
            if (params.description !== undefined) existing.description = params.description;
            if (params.is_active !== undefined) existing.is_active = params.is_active;
            return {
                success: true,
                device: {
                    ...existing
                }
            };
        }
        return {
            success: false,
            detail: "Device not found"
        };
    }
}
async function toggleDeviceStatus(deviceId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        if (res.ok) {
            const data = await res.json();
            return {
                success: true,
                device: data
            };
        }
    } catch  {
    // Fallback offline toggle
    }
    const existing = INITIAL_MOCK_DEVICES.find((d)=>d.id === deviceId);
    if (existing) {
        existing.is_active = isActive;
        return {
            success: true,
            device: {
                ...existing
            }
        };
    }
    return {
        success: false,
        detail: "Device not found"
    };
}
async function deleteSupportedDevice(deviceId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/devices/${deviceId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete device"
            };
        }
    } catch  {
        // Fallback offline delete
        const idx = INITIAL_MOCK_DEVICES.findIndex((d)=>d.id === deviceId);
        if (idx !== -1) {
            INITIAL_MOCK_DEVICES.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
async function uploadImageFile(file) {
    try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch(`${API_BASE_URL}/admin/upload`, {
            method: "POST",
            body: formData
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                url: data.url
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Upload failed."
            };
        }
    } catch (err) {
        return {
            success: false,
            detail: err?.message || "Network error during file upload."
        };
    }
}
async function fetchXtreamSettings() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/xtream`, {
            cache: "no-store"
        });
        if (res.ok) {
            const data = await res.json();
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_xtream_settings", JSON.stringify(data));
            }
            return data;
        }
    } catch  {
    // API server offline fallback
    }
    if ("TURBOPACK compile-time truthy", 1) {
        const local = localStorage.getItem("multicable_xtream_settings");
        if (local) {
            try {
                return JSON.parse(local);
            } catch  {}
        }
    }
    return INITIAL_MOCK_XTREAM;
}
async function updateXtreamSettings(params) {
    if ("TURBOPACK compile-time truthy", 1) {
        localStorage.setItem("multicable_xtream_settings", JSON.stringify(params));
    }
    try {
        const res = await fetch(`${API_BASE_URL}/admin/xtream`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_xtream_settings", JSON.stringify(data));
            }
            return {
                success: true,
                settings: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update Xtream settings"
            };
        }
    } catch  {
        // Fallback offline update
        INITIAL_MOCK_XTREAM.server_url = params.server_url;
        INITIAL_MOCK_XTREAM.test_username = params.test_username;
        INITIAL_MOCK_XTREAM.test_password = params.test_password;
        INITIAL_MOCK_XTREAM.real_username = params.real_username;
        INITIAL_MOCK_XTREAM.real_password = params.real_password;
        INITIAL_MOCK_XTREAM.updated_at = new Date().toISOString();
        return {
            success: true,
            settings: {
                ...INITIAL_MOCK_XTREAM
            }
        };
    }
}
const INITIAL_MOCK_CONTACT_INFO = {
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
    updated_at: "2026-03-01T00:00:00Z"
};
async function fetchContactInfo() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact-info`, {
            cache: "no-store"
        });
        if (res.ok) {
            const data = await res.json();
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_contact_info", JSON.stringify(data));
            }
            return data;
        }
    } catch  {
    // API server offline fallback
    }
    if ("TURBOPACK compile-time truthy", 1) {
        const local = localStorage.getItem("multicable_contact_info");
        if (local) {
            try {
                return JSON.parse(local);
            } catch  {}
        }
    }
    return INITIAL_MOCK_CONTACT_INFO;
}
async function updateContactInfo(params) {
    if ("TURBOPACK compile-time truthy", 1) {
        localStorage.setItem("multicable_contact_info", JSON.stringify(params));
    }
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contact-info`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_contact_info", JSON.stringify(data));
            }
            return {
                success: true,
                info: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update contact info"
            };
        }
    } catch  {
        return {
            success: true,
            info: {
                ...params,
                updated_at: new Date().toISOString()
            }
        };
    }
}
const INITIAL_MOCK_HERO_SLIDES = [
    {
        id: 1,
        badge: "ENTERTAINMENT IN HD",
        headline: "250+ Live Channels & On-Demand Movies, Serials & Entertainment",
        description: "Enjoy 250+ live TV channels and a huge library of on-demand movies, all in stunning HD. Stream your favorite shows anytime, on multiple devices, with no hidden fees and complete flexibility.",
        bg_image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80",
        order_num: 1,
        is_active: true
    },
    {
        id: 2,
        badge: "SIMPLE, FLEXIBLE PLANS",
        headline: "All-in-One Entertainment at an Affordable Monthly Rate",
        description: "Enjoy unlimited entertainment with flexible options. Add extra devices for a low additional cost, and take advantage of special discounts and promotions.",
        bg_image: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80",
        order_num: 2,
        is_active: true
    }
];
async function fetchHeroSlides() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/hero-slides`, {
            cache: "no-store"
        });
        if (res.ok) {
            const slides = await res.json();
            if (Array.isArray(slides)) return slides;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_HERO_SLIDES;
}
async function createHeroSlide(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/hero-slides`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create hero slide"
            };
        }
    } catch  {
        const newSlide = {
            id: Date.now(),
            badge: params.badge || "ENTERTAINMENT IN HD",
            headline: params.headline,
            description: params.description,
            bg_image: params.bg_image,
            order_num: params.order_num ?? 0,
            is_active: params.is_active ?? true
        };
        INITIAL_MOCK_HERO_SLIDES.unshift(newSlide);
        return {
            success: true,
            slide: newSlide
        };
    }
}
async function updateHeroSlide(slideId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update hero slide"
            };
        }
    } catch  {
        const slide = INITIAL_MOCK_HERO_SLIDES.find((s)=>s.id === slideId);
        if (slide) {
            if (params.badge !== undefined) slide.badge = params.badge;
            if (params.headline !== undefined) slide.headline = params.headline;
            if (params.description !== undefined) slide.description = params.description;
            if (params.bg_image !== undefined) slide.bg_image = params.bg_image;
            if (params.order_num !== undefined) slide.order_num = params.order_num;
            if (params.is_active !== undefined) slide.is_active = params.is_active;
        }
        return {
            success: true,
            slide
        };
    }
}
async function toggleHeroSlideStatus(slideId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to toggle status"
            };
        }
    } catch  {
        const slide = INITIAL_MOCK_HERO_SLIDES.find((s)=>s.id === slideId);
        if (slide) {
            slide.is_active = isActive;
        }
        return {
            success: true,
            slide
        };
    }
}
async function deleteHeroSlide(slideId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete hero slide"
            };
        }
    } catch  {
        const idx = INITIAL_MOCK_HERO_SLIDES.findIndex((s)=>s.id === slideId);
        if (idx !== -1) {
            INITIAL_MOCK_HERO_SLIDES.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
const INITIAL_MOCK_ABOUT_CONTENT = {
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
    updated_at: "2026-03-01T00:00:00Z"
};
async function fetchAboutPageContent() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/about-content`, {
            cache: "no-store"
        });
        if (res.ok) {
            const data = await res.json();
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_about_content", JSON.stringify(data));
            }
            return data;
        }
    } catch  {
    // API server offline fallback
    }
    if ("TURBOPACK compile-time truthy", 1) {
        const local = localStorage.getItem("multicable_about_content");
        if (local) {
            try {
                return JSON.parse(local);
            } catch  {}
        }
    }
    return INITIAL_MOCK_ABOUT_CONTENT;
}
async function updateAboutPageContent(params) {
    if ("TURBOPACK compile-time truthy", 1) {
        localStorage.setItem("multicable_about_content", JSON.stringify(params));
    }
    try {
        const res = await fetch(`${API_BASE_URL}/admin/about-content`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_about_content", JSON.stringify(data));
            }
            return {
                success: true,
                content: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update About page content"
            };
        }
    } catch  {
        return {
            success: true,
            content: {
                ...params,
                updated_at: new Date().toISOString()
            }
        };
    }
}
const INITIAL_MOCK_TV_APP_SLIDES = [
    {
        id: 1,
        title: "Live Cricket World Cup Feature",
        image_url: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1920&q=80",
        target_type: "category",
        target_value: "Sports",
        order_num: 1,
        is_active: true
    },
    {
        id: 2,
        title: "Exclusive VOD Movies Collection",
        image_url: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=1920&q=80",
        target_type: "vod",
        target_value: "movies",
        order_num: 2,
        is_active: true
    }
];
async function fetchTvAppSlides() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/tv-slides`, {
            cache: "no-store"
        });
        if (res.ok) {
            const slides = await res.json();
            if (Array.isArray(slides)) return slides;
        }
    } catch  {
    // API server offline fallback
    }
    return INITIAL_MOCK_TV_APP_SLIDES;
}
async function createTvAppSlide(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/tv-slides`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to create TV app slide"
            };
        }
    } catch  {
        const newSlide = {
            id: Date.now(),
            title: params.title,
            image_url: params.image_url,
            target_type: params.target_type || "category",
            target_value: params.target_value || "",
            order_num: params.order_num ?? 0,
            is_active: params.is_active ?? true
        };
        INITIAL_MOCK_TV_APP_SLIDES.unshift(newSlide);
        return {
            success: true,
            slide: newSlide
        };
    }
}
async function updateTvAppSlide(slideId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update TV app slide"
            };
        }
    } catch  {
        const slide = INITIAL_MOCK_TV_APP_SLIDES.find((s)=>s.id === slideId);
        if (slide) {
            if (params.title !== undefined) slide.title = params.title;
            if (params.image_url !== undefined) slide.image_url = params.image_url;
            if (params.target_type !== undefined) slide.target_type = params.target_type;
            if (params.target_value !== undefined) slide.target_value = params.target_value;
            if (params.order_num !== undefined) slide.order_num = params.order_num;
            if (params.is_active !== undefined) slide.is_active = params.is_active;
        }
        return {
            success: true,
            slide
        };
    }
}
async function toggleTvAppSlideStatus(slideId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                slide: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to toggle status"
            };
        }
    } catch  {
        const slide = INITIAL_MOCK_TV_APP_SLIDES.find((s)=>s.id === slideId);
        if (slide) {
            slide.is_active = isActive;
        }
        return {
            success: true,
            slide
        };
    }
}
async function deleteTvAppSlide(slideId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/tv-slides/${slideId}`, {
            method: "DELETE"
        });
        if (res.ok) {
            return {
                success: true
            };
        } else {
            const data = await res.json();
            return {
                success: false,
                detail: data.detail || "Failed to delete TV app slide"
            };
        }
    } catch  {
        const idx = INITIAL_MOCK_TV_APP_SLIDES.findIndex((s)=>s.id === slideId);
        if (idx !== -1) {
            INITIAL_MOCK_TV_APP_SLIDES.splice(idx, 1);
        }
        return {
            success: true
        };
    }
}
const INITIAL_MOCK_TERMS_CLAUSES = [
    {
        id: 1,
        section_num: 1,
        title: "Service Overview",
        content: "Multicable BD provides Live TV streaming services intended for personal entertainment use only.",
        is_alert: true,
        order_num: 1,
        is_active: true
    },
    {
        id: 2,
        section_num: 2,
        title: "Subscription & Activation",
        content: "Service is activated after successful payment. Subscription duration starts immediately after activation. Prices may change at any time without prior notice.",
        is_alert: false,
        order_num: 2,
        is_active: true
    },
    {
        id: 3,
        section_num: 3,
        title: "Free Trial",
        content: "We may offer a limited trial period. Once a paid subscription is activated, no refund will be provided.",
        is_alert: false,
        order_num: 3,
        is_active: true
    },
    {
        id: 4,
        section_num: 4,
        title: "Refund Policy",
        content: "All sales are final. No refunds will be issued after activation unless service was not delivered at all or technical failure occurred from our side.",
        is_alert: true,
        order_num: 4,
        is_active: true
    },
    {
        id: 5,
        section_num: 5,
        title: "Account Usage Policy",
        content: "Each subscription is limited to the allowed number of devices. Account sharing is strictly prohibited. Multiple IP access may result in suspension.",
        is_alert: false,
        order_num: 5,
        is_active: true
    }
];
async function fetchTermsClauses() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/terms`, {
            cache: "no-store"
        });
        if (res.ok) {
            const clauses = await res.json();
            if (Array.isArray(clauses)) return clauses;
        }
    } catch  {}
    return INITIAL_MOCK_TERMS_CLAUSES;
}
async function createTermsClause(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/terms`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to create terms clause"
        };
    } catch  {
        const newC = {
            id: Date.now(),
            section_num: params.section_num || 1,
            title: params.title,
            content: params.content,
            is_alert: params.is_alert ?? false,
            order_num: params.order_num ?? 0,
            is_active: params.is_active ?? true
        };
        INITIAL_MOCK_TERMS_CLAUSES.push(newC);
        return {
            success: true,
            clause: newC
        };
    }
}
async function updateTermsClause(clauseId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to update terms clause"
        };
    } catch  {
        const c = INITIAL_MOCK_TERMS_CLAUSES.find((x)=>x.id === clauseId);
        if (c) {
            if (params.section_num !== undefined) c.section_num = params.section_num;
            if (params.title !== undefined) c.title = params.title;
            if (params.content !== undefined) c.content = params.content;
            if (params.is_alert !== undefined) c.is_alert = params.is_alert;
            if (params.order_num !== undefined) c.order_num = params.order_num;
            if (params.is_active !== undefined) c.is_active = params.is_active;
        }
        return {
            success: true,
            clause: c
        };
    }
}
async function toggleTermsClauseStatus(clauseId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to toggle status"
        };
    } catch  {
        const c = INITIAL_MOCK_TERMS_CLAUSES.find((x)=>x.id === clauseId);
        if (c) c.is_active = isActive;
        return {
            success: true,
            clause: c
        };
    }
}
async function deleteTermsClause(clauseId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/terms/${clauseId}`, {
            method: "DELETE"
        });
        if (res.ok) return {
            success: true
        };
        const data = await res.json();
        return {
            success: false,
            detail: data.detail || "Failed to delete terms clause"
        };
    } catch  {
        const idx = INITIAL_MOCK_TERMS_CLAUSES.findIndex((x)=>x.id === clauseId);
        if (idx !== -1) INITIAL_MOCK_TERMS_CLAUSES.splice(idx, 1);
        return {
            success: true
        };
    }
}
const INITIAL_MOCK_PRIVACY_CLAUSES = [
    {
        id: 1,
        section_num: 1,
        title: "Information We Collect",
        content: "When you use our service, we may collect name, phone number, email address, billing/payment info, IP address, device details, and support communication data.",
        order_num: 1,
        is_active: true
    },
    {
        id: 2,
        section_num: 2,
        title: "How We Use Information",
        content: "Your information is used to provide and maintain our Live TV services, process transactions, improve service performance, and send important updates.",
        order_num: 2,
        is_active: true
    },
    {
        id: 3,
        section_num: 3,
        title: "Data Protection",
        content: "We take reasonable technical and organizational measures to protect your data. However, no system is completely secure.",
        order_num: 3,
        is_active: true
    },
    {
        id: 4,
        section_num: 4,
        title: "Sharing of Information",
        content: "We do not sell or trade your personal data. We may share data with payment processors, hosting providers, and legal authorities when required.",
        order_num: 4,
        is_active: true
    }
];
async function fetchPrivacyClauses() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/privacy`, {
            cache: "no-store"
        });
        if (res.ok) {
            const clauses = await res.json();
            if (Array.isArray(clauses)) return clauses;
        }
    } catch  {}
    return INITIAL_MOCK_PRIVACY_CLAUSES;
}
async function createPrivacyClause(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/privacy`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to create privacy clause"
        };
    } catch  {
        const newC = {
            id: Date.now(),
            section_num: params.section_num || 1,
            title: params.title,
            content: params.content,
            order_num: params.order_num ?? 0,
            is_active: params.is_active ?? true
        };
        INITIAL_MOCK_PRIVACY_CLAUSES.push(newC);
        return {
            success: true,
            clause: newC
        };
    }
}
async function updatePrivacyClause(clauseId, params) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to update privacy clause"
        };
    } catch  {
        const c = INITIAL_MOCK_PRIVACY_CLAUSES.find((x)=>x.id === clauseId);
        if (c) {
            if (params.section_num !== undefined) c.section_num = params.section_num;
            if (params.title !== undefined) c.title = params.title;
            if (params.content !== undefined) c.content = params.content;
            if (params.order_num !== undefined) c.order_num = params.order_num;
            if (params.is_active !== undefined) c.is_active = params.is_active;
        }
        return {
            success: true,
            clause: c
        };
    }
}
async function togglePrivacyClauseStatus(clauseId, isActive) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                is_active: isActive
            })
        });
        const data = await res.json();
        if (res.ok) return {
            success: true,
            clause: data
        };
        return {
            success: false,
            detail: data.detail || "Failed to toggle status"
        };
    } catch  {
        const c = INITIAL_MOCK_PRIVACY_CLAUSES.find((x)=>x.id === clauseId);
        if (c) c.is_active = isActive;
        return {
            success: true,
            clause: c
        };
    }
}
async function deletePrivacyClause(clauseId) {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/privacy/${clauseId}`, {
            method: "DELETE"
        });
        if (res.ok) return {
            success: true
        };
        const data = await res.json();
        return {
            success: false,
            detail: data.detail || "Failed to delete privacy clause"
        };
    } catch  {
        const idx = INITIAL_MOCK_PRIVACY_CLAUSES.findIndex((x)=>x.id === clauseId);
        if (idx !== -1) INITIAL_MOCK_PRIVACY_CLAUSES.splice(idx, 1);
        return {
            success: true
        };
    }
}
const INITIAL_MOCK_MOVIES_CONTENT = {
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
    updated_at: "2026-03-01T00:00:00Z"
};
async function activateFreeTrialSubscription(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/payments/free-trial/activate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            return {
                success: true,
                subscription_id: data.subscription_id,
                message: data.message
            };
        } else {
            return {
                success: false,
                message: data.detail || "Failed to activate free trial"
            };
        }
    } catch (err) {
        return {
            success: false,
            message: err?.message || "Network error"
        };
    }
}
async function fetchMoviesPageContent() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/movies-content`, {
            cache: "no-store"
        });
        if (res.ok) {
            const data = await res.json();
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_movies_content", JSON.stringify(data));
            }
            return data;
        }
    } catch  {
    // API server offline fallback
    }
    if ("TURBOPACK compile-time truthy", 1) {
        const local = localStorage.getItem("multicable_movies_content");
        if (local) {
            try {
                return JSON.parse(local);
            } catch  {}
        }
    }
    return INITIAL_MOCK_MOVIES_CONTENT;
}
async function updateMoviesPageContent(params) {
    if ("TURBOPACK compile-time truthy", 1) {
        localStorage.setItem("multicable_movies_content", JSON.stringify(params));
    }
    try {
        const res = await fetch(`${API_BASE_URL}/admin/movies-content`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await res.json();
        if (res.ok) {
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem("multicable_movies_content", JSON.stringify(data));
            }
            return {
                success: true,
                content: data
            };
        } else {
            return {
                success: false,
                detail: data.detail || "Failed to update Movies page content"
            };
        }
    } catch  {
        return {
            success: true,
            content: {
                ...params,
                updated_at: new Date().toISOString()
            }
        };
    }
}
async function fetchUserActiveSubscription(email) {
    if (!email || !email.trim()) return null;
    try {
        const res = await fetch(`${API_BASE_URL}/auth/me/subscription?email=${encodeURIComponent(email.trim())}`, {
            cache: "no-store"
        });
        if (res.ok) {
            return await res.json();
        }
    } catch  {
    // Server offline fallback
    }
    return null;
}
async function sendDeviceHeartbeat(params) {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/me/device-heartbeat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        if (res.ok) {
            return await res.json();
        }
    } catch  {}
    return null;
}
async function fetchUserActiveDevices(email) {
    if (!email || !email.trim()) return [];
    try {
        const res = await fetch(`${API_BASE_URL}/auth/me/active-devices?email=${encodeURIComponent(email.trim())}`, {
            cache: "no-store"
        });
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data)) return data;
        }
    } catch  {}
    return [];
}
async function disconnectUserDevice(email, deviceId) {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/me/active-devices?email=${encodeURIComponent(email.trim())}&device_id=${encodeURIComponent(deviceId)}`, {
            method: "DELETE"
        });
        return res.ok;
    } catch  {
        return false;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/authApi.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ADMIN_EMAILS",
    ()=>ADMIN_EMAILS,
    "checkIsAdminEmail",
    ()=>checkIsAdminEmail,
    "forgotPasswordWithBackend",
    ()=>forgotPasswordWithBackend,
    "loginWithBackend",
    ()=>loginWithBackend,
    "registerWithBackend",
    ()=>registerWithBackend,
    "resetPasswordWithBackend",
    ()=>resetPasswordWithBackend,
    "socialLoginWithBackend",
    ()=>socialLoginWithBackend
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/googleAuth.ts [app-client] (ecmascript)");
;
const API_BASE_URL = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const ADMIN_EMAILS = [
    "admin@multicablebd.com",
    "mdtaizulislam50@gmail.com"
];
function checkIsAdminEmail(email) {
    if (!email) return false;
    return ADMIN_EMAILS.some((adminEmail)=>adminEmail.toLowerCase() === email.toLowerCase().trim());
}
async function loginWithBackend(params) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: params.email,
                password: params.password
            })
        });
        const data = await response.json();
        if (!response.ok) {
            return {
                success: false,
                message: data.detail || "Invalid email address or password."
            };
        }
        const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));
        const userProfile = {
            name: data.name,
            email: data.email,
            picture: data.picture,
            provider: data.provider || "email",
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(userProfile);
        return {
            success: true,
            user: userProfile
        };
    } catch  {
        // Fallback client session if backend service is unreachable
        const isAdmin = checkIsAdminEmail(params.email);
        const fallbackProfile = {
            name: params.email.split("@")[0].toUpperCase(),
            email: params.email,
            provider: "email",
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(fallbackProfile);
        return {
            success: true,
            user: fallbackProfile
        };
    }
}
async function registerWithBackend(params) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: params.fullName,
                email: params.email,
                password: params.password,
                phone: params.phoneNumber
            })
        });
        const data = await response.json();
        if (!response.ok) {
            return {
                success: false,
                message: data.detail || "Registration failed. Please try again."
            };
        }
        const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));
        const userProfile = {
            name: data.name,
            email: data.email,
            picture: data.picture,
            provider: "email",
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(userProfile);
        return {
            success: true,
            user: userProfile
        };
    } catch  {
        // Fallback client session if backend service is unreachable
        const isAdmin = checkIsAdminEmail(params.email);
        const fallbackProfile = {
            name: params.fullName || "Taizul Islam",
            email: params.email,
            provider: "email",
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(fallbackProfile);
        return {
            success: true,
            user: fallbackProfile
        };
    }
}
async function socialLoginWithBackend(params) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/social-login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(params)
        });
        const data = await response.json();
        if (!response.ok) {
            return {
                success: false,
                message: data.detail || "Social authentication failed."
            };
        }
        const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));
        const userProfile = {
            name: data.name,
            email: data.email,
            picture: data.picture,
            provider: data.provider || params.provider,
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(userProfile);
        return {
            success: true,
            user: userProfile
        };
    } catch  {
        // Fallback client session if backend service is unreachable
        const isAdmin = checkIsAdminEmail(params.email);
        const fallbackProfile = {
            name: params.name,
            email: params.email,
            picture: params.picture,
            provider: params.provider,
            is_admin: isAdmin
        };
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$googleAuth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setCurrentUser"])(fallbackProfile);
        return {
            success: true,
            user: fallbackProfile
        };
    }
}
async function forgotPasswordWithBackend(email) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email
            })
        });
        const data = await response.json();
        if (!response.ok) {
            return {
                success: false,
                message: data.detail || "No account found with this email address."
            };
        }
        return {
            success: true,
            message: data.message || "Reset PIN sent to your email.",
            reset_code: data.reset_code
        };
    } catch (err) {
        console.error("Forgot password API fetch error:", err);
        return {
            success: false,
            message: `Failed to connect to backend server (${API_BASE_URL}). Please ensure backend is running.`
        };
    }
}
async function resetPasswordWithBackend(email, resetCode, newPassword) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                reset_code: resetCode,
                new_password: newPassword
            })
        });
        const data = await response.json();
        if (!response.ok) {
            return {
                success: false,
                message: data.detail || "Invalid or expired reset code."
            };
        }
        return {
            success: true,
            message: data.message || "Password reset successfully!"
        };
    } catch (err) {
        console.error("Reset password API fetch error:", err);
        return {
            success: false,
            message: `Failed to connect to backend server (${API_BASE_URL}). Please ensure backend is running.`
        };
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/cartStorage.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "addToCart",
    ()=>addToCart,
    "clearCart",
    ()=>clearCart,
    "getCartItems",
    ()=>getCartItems,
    "getCartTotalCount",
    ()=>getCartTotalCount,
    "removeFromCart",
    ()=>removeFromCart,
    "saveCartItems",
    ()=>saveCartItems,
    "updateCartAppCount",
    ()=>updateCartAppCount,
    "updateCartQuantity",
    ()=>updateCartQuantity
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$siteConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/siteConfig.ts [app-client] (ecmascript)");
;
const STORAGE_KEY = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$siteConfig$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["siteConfig"].storageKeys.cart;
function getCartItems() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
    } catch  {
    // Fallback on error
    }
    return [];
}
function saveCartItems(items) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        window.dispatchEvent(new Event("tbox_cart_change"));
    } catch  {
    // Storage fail fallback
    }
}
function addToCart(newItem) {
    const current = getCartItems();
    const existingIdx = current.findIndex((item)=>item.id === newItem.id);
    let updated;
    if (existingIdx !== -1) {
        updated = current.map((item, idx)=>idx === existingIdx ? {
                ...item,
                quantity: item.quantity + (newItem.quantity || 1)
            } : item);
    } else {
        updated = [
            ...current,
            {
                ...newItem,
                quantity: newItem.quantity || 1,
                appCount: newItem.appCount || 0
            }
        ];
    }
    saveCartItems(updated);
    return updated;
}
function removeFromCart(id) {
    const current = getCartItems();
    const updated = current.filter((item)=>item.id !== id);
    saveCartItems(updated);
    return updated;
}
function updateCartQuantity(id, delta) {
    const current = getCartItems();
    const updated = current.map((item)=>{
        if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? {
                ...item,
                quantity: newQty
            } : null;
        }
        return item;
    }).filter(Boolean);
    saveCartItems(updated);
    return updated;
}
function updateCartAppCount(id, delta) {
    const current = getCartItems();
    const updated = current.map((item)=>{
        if (item.id === id) {
            const newApp = Math.max(0, (item.appCount || 0) + delta);
            return {
                ...item,
                appCount: newApp
            };
        }
        return item;
    });
    saveCartItems(updated);
    return updated;
}
function getCartTotalCount() {
    const items = getCartItems();
    return items.reduce((acc, item)=>acc + item.quantity, 0);
}
function clearCart() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        localStorage.removeItem(STORAGE_KEY);
        window.dispatchEvent(new Event("tbox_cart_change"));
    } catch  {
    //
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/googleAuth.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "clearCurrentUser",
    ()=>clearCurrentUser,
    "getCurrentUser",
    ()=>getCurrentUser,
    "parseJwt",
    ()=>parseJwt,
    "setCurrentUser",
    ()=>setCurrentUser,
    "triggerGoogleSignIn",
    ()=>triggerGoogleSignIn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/authApi.ts [app-client] (ecmascript)");
;
let isGoogleInitialized = false;
function parseJwt(token) {
    try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(atob(base64).split("").map((c)=>"%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
        return JSON.parse(jsonPayload);
    } catch  {
        return null;
    }
}
function getCurrentUser() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const stored = localStorage.getItem("tbox_user");
        return stored ? JSON.parse(stored) : null;
    } catch  {
        return null;
    }
}
function setCurrentUser(user) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    localStorage.setItem("tbox_user", JSON.stringify(user));
    window.dispatchEvent(new Event("tbox_auth_change"));
}
function clearCurrentUser() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    localStorage.removeItem("tbox_user");
    window.dispatchEvent(new Event("tbox_auth_change"));
}
function triggerGoogleSignIn(onSuccess) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const clientId = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
    const handleSuccess = async (profile)=>{
        const rawName = profile?.name || "Demo User";
        const rawEmail = profile?.email || "demo.user@multicablebd.com";
        const rawPicture = profile?.picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80";
        const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$authApi$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["socialLoginWithBackend"])({
            name: rawName,
            email: rawEmail,
            picture: rawPicture,
            provider: "google"
        });
        if (res.user) {
            onSuccess(res.user);
        }
    };
    // If no Client ID is provided, sign in using default user profile for testing
    if (!clientId) {
        handleSuccess();
        return;
    }
    const handleCredentialResponse = (response)=>{
        if (response && response.credential) {
            const userData = parseJwt(response.credential);
            if (userData) {
                handleSuccess({
                    name: userData.name,
                    email: userData.email,
                    picture: userData.picture
                });
                return;
            }
        }
        handleSuccess();
    };
    const launchGooglePopup = ()=>{
        try {
            // Use OAuth2 Token Client Popup (recommended for custom button triggers)
            if (window.google?.accounts?.oauth2) {
                const tokenClient = window.google.accounts.oauth2.initTokenClient({
                    client_id: clientId,
                    scope: "email profile openid",
                    callback: async (tokenResponse)=>{
                        if (tokenResponse && tokenResponse.access_token) {
                            try {
                                const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                                    headers: {
                                        Authorization: `Bearer ${tokenResponse.access_token}`
                                    }
                                });
                                const userData = await res.json();
                                handleSuccess({
                                    name: userData.name,
                                    email: userData.email,
                                    picture: userData.picture
                                });
                            } catch  {
                                handleSuccess();
                            }
                        } else {
                            handleSuccess();
                        }
                    }
                });
                tokenClient.requestAccessToken();
            } else if (window.google?.accounts?.id) {
                if (!isGoogleInitialized) {
                    window.google.accounts.id.initialize({
                        client_id: clientId,
                        callback: handleCredentialResponse,
                        auto_select: false
                    });
                    isGoogleInitialized = true;
                }
                window.google.accounts.id.prompt();
            } else {
                handleSuccess();
            }
        } catch  {
            handleSuccess();
        }
    };
    if (window.google?.accounts?.oauth2 || window.google?.accounts?.id) {
        launchGooglePopup();
    } else {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = ()=>launchGooglePopup();
        script.onerror = ()=>handleSuccess();
        document.body.appendChild(script);
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_1-a7yk2._.js.map