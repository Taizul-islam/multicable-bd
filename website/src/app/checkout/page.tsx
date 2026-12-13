"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";

import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { getCurrentUser, UserProfile } from "@/utils/googleAuth";
import { getCartItems, clearCart, CartItem } from "@/utils/cartStorage";
import { ALL_COUNTRIES } from "@/utils/countries";
import { fetchAdminCoupons, AdminCoupon, activateFreeTrialSubscription, fetchUserActiveSubscription, UserSubscriptionStatus } from "@/utils/adminApi";
import { siteConfig } from "@/config/siteConfig";

const API_BASE_URL = siteConfig.apiUrl;
const PAYPAL_CLIENT_ID = siteConfig.payment.paypalClientId;

interface Coupon {
  code: string;
  type: "percent" | "fixed";
  amount: number;
  label: string;
}

const AVAILABLE_COUPONS: Record<string, Coupon> = {
  MULTICABLE20: { code: "MULTICABLE20", type: "percent", amount: 20, label: "20% OFF" },
  OFF25: { code: "OFF25", type: "percent", amount: 25, label: "25% OFF" },
  WELCOME15: { code: "WELCOME15", type: "percent", amount: 15, label: "15% OFF" },
  SAVE10: { code: "SAVE10", type: "fixed", amount: 10, label: "$10.00 OFF" },
};

export default function CheckoutPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("US");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [country, setCountry] = useState("United States (US)");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [billingSame, setBillingSame] = useState(true);

  // Selected Payment Method
  const [paymentMethod, setPaymentMethod] = useState<"paypal" | "card">("paypal");

  // Subscription Billing Options
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [billingType, setBillingType] = useState<"one-time" | "auto-renew">("auto-renew");

  // Auto-Detected Location State
  const [detectedLocation, setDetectedLocation] = useState<{
    city?: string;
    region?: string;
    country?: string;
    ip?: string;
  } | null>(null);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<AdminCoupon[]>([]);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Checkout Status / Error
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [activatingTrial, setActivatingTrial] = useState(false);
  const [alreadyClaimedTrial, setAlreadyClaimedTrial] = useState(false);
  const [activeSubDetails, setActiveSubDetails] = useState<UserSubscriptionStatus | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [mounted, setMounted] = useState(false);
  const rawHasFreeTrial = cartItems.some((item) => (item.trial_days || 0) > 0);
  const hasFreeTrial = rawHasFreeTrial && !alreadyClaimedTrial;

  useEffect(() => {
    const checkTrialEligibility = async () => {
      if (!email || !email.trim()) return;
      try {
        const sub = await fetchUserActiveSubscription(email);
        if (sub && (sub.has_active_subscription || sub.subscription_id)) {
          setAlreadyClaimedTrial(true);
          if (sub.has_active_subscription && sub.status !== "Expired") {
            setActiveSubDetails(sub);
          } else {
            setActiveSubDetails(null);
          }
        } else {
          setAlreadyClaimedTrial(false);
          setActiveSubDetails(null);
        }
      } catch {
        setAlreadyClaimedTrial(false);
        setActiveSubDetails(null);
      }
    };
    checkTrialEligibility();
  }, [email]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr.split("T")[0];
    }
  };

  const handleStartFreeTrial = async () => {
    if (!validateAddressForm()) return;
    setActivatingTrial(true);
    setCheckoutError(null);
    try {
      const planId = parseInt(cartItems[0]?.id.replace("plan-", "") || "1");
      const res = await activateFreeTrialSubscription({
        customer_email: email.trim(),
        customer_name: fullName.trim(),
        plan_id: planId,
      });
      if (res.success) {
        clearCart();
        window.location.href = "/dashboard";
      } else {
        setCheckoutError(res.message || "Failed to activate free trial.");
      }
    } catch (err: any) {
      setCheckoutError(err.message || "Network error during free trial activation.");
    } finally {
      setActivatingTrial(false);
    }
  };

  // Order Placement Modal State
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState("");
  const [placedOrderTotal, setPlacedOrderTotal] = useState(0);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const activeUser = getCurrentUser();
    setCurrentUser(activeUser);
    if (activeUser) {
      if (activeUser.name) setFullName(activeUser.name);
      if (activeUser.email) setEmail(activeUser.email);
    }

    const loadCart = () => {
      setCartItems(getCartItems());
    };

    loadCart();

    const loadCouponsFromDb = async () => {
      const coupons = await fetchAdminCoupons();
      setAvailableCoupons(coupons.filter((c) => c.is_active));
    };

    loadCouponsFromDb();

    window.addEventListener("storage", loadCart);
    window.addEventListener("tbox_cart_change", loadCart);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", loadCart);
      window.removeEventListener("tbox_cart_change", loadCart);
    };
  }, []);

  const handleCountryChange = (newCountryName: string) => {
    setCountry(newCountryName);
    const matched = ALL_COUNTRIES.find((c) => c.name === newCountryName);
    if (matched) {
      setCountryCode(matched.code);
    }
  };

  const handleCountryCodeChange = (newCode: string) => {
    setCountryCode(newCode);
    const matched = ALL_COUNTRIES.find((c) => c.code === newCode);
    if (matched) {
      setCountry(matched.name);
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);

    const cleanCode = couponInput.trim().toUpperCase();
    if (!cleanCode) return;

    // Check against live database coupons (or static fallbacks)
    const matchedDb = availableCoupons.find(
      (c) => c.code.trim().toUpperCase() === cleanCode && c.is_active
    );

    if (matchedDb) {
      setAppliedCoupon({
        code: matchedDb.code,
        type: matchedDb.discount_type,
        amount: matchedDb.discount_amount,
        label: matchedDb.label || (matchedDb.discount_type === "percent" ? `${matchedDb.discount_amount}% OFF` : `$${matchedDb.discount_amount} OFF`),
      });
      setCouponInput("");
    } else if (AVAILABLE_COUPONS[cleanCode]) {
      setAppliedCoupon(AVAILABLE_COUPONS[cleanCode]);
      setCouponInput("");
    } else {
      setCouponError(`Invalid or inactive coupon code "${cleanCode}".`);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
  };

  // Pricing calculations
  const multiplier = billingCycle === "yearly" ? 10 : 1;
  const baseItemTotal = cartItems.reduce((acc, item) => acc + (item.price * multiplier) * item.quantity, 0);
  const appTotal = cartItems.reduce((acc, item) => {
    const appCost = item.appCount && item.appCount > 0 ? (item.appCount - 1) * 3 * multiplier : 0;
    return acc + appCost;
  }, 0);

  const rawSubtotal = baseItemTotal + appTotal;

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percent") {
      discountAmount = (rawSubtotal * appliedCoupon.amount) / 100;
    } else if (appliedCoupon.type === "fixed") {
      discountAmount = Math.min(rawSubtotal, appliedCoupon.amount);
    }
  }

  const subtotalAfterDiscount = Math.max(0, rawSubtotal - discountAmount);
  const merchantFee = subtotalAfterDiscount * 0.03;
  const activationFee = cartItems.length > 0 ? 5.0 : 0.0;
  const grandTotal = subtotalAfterDiscount + merchantFee + activationFee;

  // Validation before PayPal payment
  const validateAddressForm = (): boolean => {
    setCheckoutError(null);
    if (!fullName.trim() || !email.trim() || !streetAddress.trim() || !city.trim() || !zipCode.trim()) {
      setCheckoutError("Please fill in all required name, email, and address fields before proceeding to payment.");
      return false;
    }
    return true;
  };

  // PayPal Create Order callback
  const handleCreatePaypalOrder = async () => {
    if (!validateAddressForm()) {
      throw new Error("Address validation failed.");
    }

    try {
      const res = await fetch(`${API_BASE_URL}/payments/paypal/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: grandTotal,
          currency: "USD",
          description: "Multicable BD IPTV Subscription",
          customer_name: fullName.trim(),
          customer_email: email.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.orderID) {
        return data.orderID;
      } else {
        throw new Error(data.detail || "Failed to create PayPal order.");
      }
    } catch (err: any) {
      setCheckoutError(err.message || "PayPal checkout creation failed.");
      throw err;
    }
  };

  // PayPal Capture Order callback
  const handleApprovePaypalOrder = async (data: { orderID: string }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/payments/paypal/capture-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderID: data.orderID,
          customer_email: email.trim(),
          customer_name: fullName.trim(),
          plan_id: cartItems[0]?.id || 1,
          duration_months: billingCycle === "yearly" ? 12 : 1,
          billing_type: billingType,
          billing_cycle: billingCycle,
        }),
      });

      const respData = await res.json();
      if (res.ok && (respData.status === "COMPLETED" || respData.order_id)) {
        const orderNum = respData.order_id || `PAYPAL-${data.orderID.slice(0, 8)}`;
        setPlacedOrderId(orderNum);
        setPlacedOrderTotal(grandTotal);
        setIsOrderPlaced(true);
        clearCart();
      } else {
        throw new Error(respData.detail || "PayPal payment capture failed.");
      }
    } catch (err: any) {
      setCheckoutError(err.message || "Payment capture error.");
    }
  };

  const handleCardCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAddressForm()) return;

    const orderNum = `MCBD-${Math.floor(1000 + Math.random() * 9000)}`;
    setPlacedOrderId(orderNum);
    setPlacedOrderTotal(grandTotal);
    setIsOrderPlaced(true);
    clearCart();
  };

  return (
    <PayPalScriptProvider
      options={{
        clientId: PAYPAL_CLIENT_ID,
        currency: "USD",
        intent: "capture",
      }}
    >
      <main className="min-h-screen flex flex-col bg-white">
        {/* Dynamic Header */}
        <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300">
          <div
            className={`transition-all duration-300 overflow-hidden ${
              isScrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100"
            }`}
          >
            <TopBar />
          </div>
          <Navbar cartCount={0} isScrolled={isScrolled} />
        </header>

        {/* Hero Banner Section */}
        <section className="relative overflow-hidden bg-[#0c1826] pt-36 pb-20 sm:pt-44 sm:pb-28">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"
              alt="Checkout Banner Background"
              fill
              priority
              className="object-cover object-center opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
              Checkout
            </h1>

            {/* Breadcrumbs */}
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80 uppercase tracking-widest">
              <Link href="/" className="hover:text-white transition-colors">
                HOME
              </Link>
              <span className="text-[#f58220]">•</span>
              <span className="text-[#f58220] font-bold">CHECKOUT</span>
            </div>
          </div>
        </section>

        {/* Main Checkout Section */}
        <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {activeSubDetails && (
              <div className="rounded-3xl bg-gradient-to-r from-[#0c1826] via-[#162538] to-[#0c1826] border border-cyan-500/30 p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-12 h-12 rounded-2xl bg-[#00a3da] text-white flex items-center justify-center shrink-0 text-xl font-black shadow-md">
                    💡
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-black text-white">Active Subscription Running ({activeSubDetails.plan_name})</h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      You currently have an active plan valid until {formatDate(activeSubDetails.end_date)}. Purchasing this new plan will extend your validity or increase your device allowance!
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2 rounded-xl bg-[#00a3da]/20 text-[#00a3da] font-extrabold text-xs uppercase tracking-wider border border-[#00a3da]/30 shrink-0">
                  Extension / Upgrade
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Shipping Address Form */}
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden">
                  {/* Header Bar inside Card */}
                  <div className="bg-[#2b384c] text-white p-6 sm:p-7 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">🚚</span>
                      <h2 className="text-base sm:text-lg font-black text-white">
                        Shipping &amp; Service Address
                      </h2>
                    </div>

                    <div className="text-xs font-semibold text-slate-300">
                      Already have an account?{" "}
                      <Link href="/login?redirect=/checkout" className="text-[#f58220] font-bold hover:underline">
                        Login
                      </Link>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="p-6 sm:p-8 space-y-5">
                    {/* Auto-Detected Location Banner if detected */}
                    {detectedLocation && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/90 flex items-center justify-between gap-3 text-xs text-slate-700 animate-fade-in">
                        <div className="flex items-center gap-2.5">
                          <span className="text-emerald-600 text-base">📍</span>
                          <div>
                            <span className="text-[10px] font-extrabold text-emerald-700 tracking-wider uppercase block">
                              AUTO-DETECTED LOCATION (IP GEOLOCATION)
                            </span>
                            <span className="font-extrabold text-[#101e2e]">
                              {[detectedLocation.city, detectedLocation.region, detectedLocation.country]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                          AUTO-FILLED
                        </span>
                      </div>
                    )}

                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                      />
                    </div>

                    {/* Email & Phone 2-Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Phone <span className="text-red-500">*</span>
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={countryCode}
                            onChange={(e) => handleCountryCodeChange(e.target.value)}
                            className="px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-xs font-bold text-slate-800 shrink-0 max-w-[140px]"
                          >
                            {ALL_COUNTRIES.map((c) => (
                              <option key={`${c.code}-${c.dialCode}`} value={c.code}>
                                {c.flag} {c.code} ({c.dialCode})
                              </option>
                            ))}
                          </select>
                          <input
                            type="tel"
                            required
                            placeholder="e.g. 212-555-0199"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-sm text-slate-800 font-semibold transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Street Address */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Street Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#f58220]">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 123 Main Street, Apt 4B"
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-sm text-slate-800 font-medium transition-all"
                        />
                      </div>
                    </div>

                    {/* Country & State 2-Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Country <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={country}
                          onChange={(e) => handleCountryChange(e.target.value)}
                          className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-xs sm:text-sm font-semibold text-slate-800 transition-all"
                        >
                          {ALL_COUNTRIES.map((c) => (
                            <option key={c.code} value={c.name}>
                              {c.flag} {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          State / Province <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. New York, California"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-sm font-semibold text-slate-800 transition-all"
                        />
                      </div>
                    </div>

                    {/* City & Zip Code 2-Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. New York, Los Angeles"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-sm font-semibold text-slate-800 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Zip / Postal Code <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 10001, 90001"
                          value={zipCode}
                          onChange={(e) => setZipCode(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-sm font-semibold text-slate-800 transition-all"
                        />
                      </div>
                    </div>

                    {/* Billing Checkbox */}
                    <div className="pt-2">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-700">
                        <input
                          type="checkbox"
                          checked={billingSame}
                          onChange={(e) => setBillingSame(e.target.checked)}
                          className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
                        />
                        <span>Billing address is same as shipping address</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Discount Coupon, Payment Gateway Selection, Order Summary */}
              <div className="lg:col-span-5 space-y-6">
                {/* 1. Discount Coupon Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 space-y-3 text-slate-800">
                  <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-slate-500">
                    <span className="text-[#f58220]">🏷️</span>
                    <span>DISCOUNT COUPON</span>
                  </div>

                  <label className="block text-xs font-bold text-slate-700">
                    Have a coupon?
                  </label>

                  {!appliedCoupon ? (
                    <div className="space-y-3">
                      <form onSubmit={handleApplyCoupon} className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. MULTICABLE20, OFF25"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] outline-none text-xs font-extrabold text-slate-800 transition-all uppercase"
                          />
                          <button
                            type="submit"
                            className="px-6 py-3 rounded-xl bg-[#2b384c] hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider cursor-pointer shadow-md transition-all shrink-0"
                          >
                            Apply
                          </button>
                        </div>

                        {couponError && (
                          <span className="text-xs font-bold text-red-500 block pt-1">
                            {couponError}
                          </span>
                        )}
                      </form>

                      {/* Clickable Promo Code Quick Badges */}
                      <div className="pt-1">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                          Available Promo Codes (Click to Apply):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(availableCoupons.length > 0
                            ? availableCoupons.map((c) => ({
                                code: c.code,
                                type: c.discount_type,
                                amount: c.discount_amount,
                                label: c.label || (c.discount_type === "percent" ? `${c.discount_amount}% OFF` : `$${c.discount_amount} OFF`),
                              }))
                            : [
                                AVAILABLE_COUPONS.MULTICABLE20,
                                AVAILABLE_COUPONS.OFF25,
                                AVAILABLE_COUPONS.WELCOME15,
                                AVAILABLE_COUPONS.SAVE10,
                              ]
                          ).map((coupon) => (
                            <button
                              key={coupon.code}
                              type="button"
                              onClick={() => {
                                setAppliedCoupon(coupon);
                                setCouponError(null);
                              }}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer border bg-orange-50 text-[#f58220] border-orange-200/80 hover:bg-[#f58220] hover:text-white shadow-2xs"
                            >
                              {coupon.code} ({coupon.label})
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Active Applied Coupon Banner */
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-600 font-black">✓</span>
                        <div>
                          <span className="font-extrabold text-emerald-900 block">
                            Coupon &ldquo;{appliedCoupon.code}&rdquo; Applied!
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                            {appliedCoupon.label} Savings
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Billing & Subscription Options Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 space-y-5 text-slate-800">
                  <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-slate-500">
                    <span className="text-[#f58220]">⏳</span>
                    <span>SUBSCRIPTION &amp; BILLING FREQUENCY</span>
                  </div>

                  {/* Billing Cycle: Monthly vs Yearly */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">Billing Cycle</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setBillingCycle("monthly")}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          billingCycle === "monthly"
                            ? "border-[#f58220] bg-orange-50/40 shadow-sm ring-2 ring-[#f58220]/20"
                            : "border-slate-200 bg-slate-50/60 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-xs text-slate-900">Monthly Billing</span>
                          <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${billingCycle === "monthly" ? "border-[#f58220] bg-[#f58220]" : "border-slate-300"}`}>
                            {billingCycle === "monthly" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">Standard monthly renewal</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBillingCycle("yearly")}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          billingCycle === "yearly"
                            ? "border-[#f58220] bg-orange-50/40 shadow-sm ring-2 ring-[#f58220]/20"
                            : "border-slate-200 bg-slate-50/60 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-xs text-slate-900">Yearly (Save 16%)</span>
                          <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${billingCycle === "yearly" ? "border-[#f58220] bg-[#f58220]" : "border-slate-300"}`}>
                            {billingCycle === "yearly" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <span className="text-[10px] font-extrabold text-emerald-600">Get 2 Months Free</span>
                      </button>
                    </div>
                  </div>

                  {/* Payment Mode: One-Time vs Auto-Renewal */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="block text-xs font-bold text-slate-700">Payment &amp; Renewal Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setBillingType("auto-renew")}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          billingType === "auto-renew"
                            ? "border-emerald-600 bg-emerald-50/40 shadow-sm ring-2 ring-emerald-600/20"
                            : "border-slate-200 bg-slate-50/60 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-xs text-slate-900">🔄 Auto-Renewal</span>
                          <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${billingType === "auto-renew" ? "border-emerald-600 bg-emerald-600" : "border-slate-300"}`}>
                            {billingType === "auto-renew" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">Billed automatically</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBillingType("one-time")}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          billingType === "one-time"
                            ? "border-emerald-600 bg-emerald-50/40 shadow-sm ring-2 ring-emerald-600/20"
                            : "border-slate-200 bg-slate-50/60 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-black text-xs text-slate-900">⚡ One-Time Payment</span>
                          <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${billingType === "one-time" ? "border-emerald-600 bg-emerald-600" : "border-slate-300"}`}>
                            {billingType === "one-time" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500">Manual renewal only</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3. Single Dedicated PayPal Payment Gateway */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 space-y-4 text-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black tracking-widest uppercase text-slate-500">
                      <span className="text-[#f58220]">💳</span>
                      <span>PAYMENT GATEWAY</span>
                    </div>

                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      SSL SECURED
                    </span>
                  </div>

                  {/* PayPal Gateway Banner */}
                  <div className="rounded-2xl border-2 border-[#f58220] p-4 bg-orange-50/20 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-[#f58220] border-2 border-white ring-2 ring-[#f58220]" />
                        <span className="text-xs font-black text-[#003087]">
                          PayPal &amp; Debit/Credit Cards
                        </span>
                      </div>
                      <span className="bg-orange-100 text-[#f58220] text-[9px] font-black px-2 py-0.5 rounded uppercase">
                        INSTANT CHECKOUT
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      Pay securely with your PayPal account or any major Visa, Mastercard, AMEX, or Discover debit/credit card.
                    </p>
                  </div>
                </div>

                {/* 3. Order Summary & PayPal Payment Buttons */}
                <div className="rounded-3xl bg-white shadow-xl border-t-4 border-t-[#f58220] border-x border-b border-slate-200/80 p-6 sm:p-8 space-y-5 text-slate-800">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-black text-[#101e2e] pb-2 border-b border-slate-100">
                    <span className="text-[#f58220]">📋</span>
                    <span>Order Summary</span>
                  </div>

                  {/* Free Trial Active Notice */}
                  {cartItems.some((item) => (item.trial_days || 0) > 0) && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white space-y-1 shadow-md">
                      <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wide">
                        <span>🎉</span>
                        <span>{Math.max(...cartItems.map((item) => item.trial_days || 0), 0)}-Day Free Trial Active</span>
                      </div>
                      <p className="text-[11px] text-emerald-100 font-medium">
                        You won&apos;t be charged today. Your paid subscription billing will start automatically after your trial ends.
                      </p>
                    </div>
                  )}

                  {/* Items List */}
                  {cartItems.length === 0 ? (
                    <div className="text-xs text-slate-400 font-bold py-2">
                      No items selected. Add packages from the catalog.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {cartItems.map((ci) => (
                        <div key={ci.id} className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <div>
                            <span className="font-extrabold text-xs text-slate-800 block">
                              {ci.name} × {ci.quantity}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="bg-slate-100 text-slate-600 font-black text-[9px] uppercase px-2 py-0.5 rounded">
                                {ci.duration || "1 MONTHS"} ({ci.devices || "1 DEVICE"})
                              </span>
                              {ci.trial_days && ci.trial_days > 0 && (
                                <span className="bg-emerald-100 text-emerald-700 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded">
                                  🎁 {ci.trial_days} Days Free Trial
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="font-black text-[#f58220] text-sm">
                            ${(ci.price * ci.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Calculation Lines */}
                  <div className="space-y-2.5 text-xs font-bold text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Package Price Subtotal</span>
                      <span className="font-black text-[#101e2e]">${rawSubtotal.toFixed(2)}</span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex items-center justify-between text-emerald-600 font-bold">
                        <span>Coupon Discount ({appliedCoupon.code})</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      <span>Subtotal</span>
                      <span className="font-black text-[#101e2e]">${subtotalAfterDiscount.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Merchant / Card Processing Fee (3%)</span>
                      <span className="font-black text-[#101e2e]">${merchantFee.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Activation Fee ($5/Order)</span>
                      <span className="font-black text-[#101e2e]">${activationFee.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* TOTAL Box */}
                  <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-200/80">
                    <span className="text-xs font-black text-slate-500 tracking-wider uppercase">TOTAL</span>
                    <span className="text-2xl font-black text-[#101e2e]">${grandTotal.toFixed(2)}</span>
                  </div>

                  {/* Free Trial Activation or Official PayPal Smart Payment Buttons */}
                  <div className="space-y-3 pt-2">
                    {rawHasFreeTrial && alreadyClaimedTrial && (
                      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 mb-3">
                        ⚠️ You have already claimed your free trial or have an existing subscription history. Free trial is disabled for this checkout. Please use standard payment methods below.
                      </div>
                    )}

                    {hasFreeTrial ? (
                      <div className="space-y-3">
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                          <span>🎁</span>
                          <span>Free Trial active: No payment required today. Click below to start your trial instantly.</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleStartFreeTrial}
                          disabled={activatingTrial || cartItems.length === 0}
                          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-emerald-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          {activatingTrial ? "Activating Free Trial..." : "🚀 Start Free Trial Now ($0.00 Today)"}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-[11px] font-semibold text-amber-900 flex items-center gap-2">
                          <span>💡</span>
                          <span>Click the yellow PayPal button below to pay securely with your PayPal account or Card.</span>
                        </div>

                        <PayPalButtons
                          style={{
                            layout: "vertical",
                            color: "gold",
                            shape: "rect",
                            label: "pay",
                          }}
                          disabled={cartItems.length === 0}
                          createOrder={handleCreatePaypalOrder}
                          onApprove={handleApprovePaypalOrder}
                          onError={(err) => {
                            setCheckoutError("PayPal checkout error. Please check your details and try again.");
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <span className="text-[10px] font-extrabold text-slate-400 uppercase text-center block pt-1 tracking-wider flex items-center justify-center gap-1">
                    <span>🛡️</span>
                    <span>Guaranteed Safe &amp; Secure 256-Bit SSL Checkout</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />

      {/* Order Completion Success Modal */}
      {isOrderPlaced && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden text-slate-800 p-8 space-y-6 text-center animate-scale-up">
            <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl font-black shadow-inner">
              ✓
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest block">
                PAYMENT &amp; ORDER SUCCESSFUL
              </span>
              <h2 className="text-2xl font-black text-slate-900">Thank You for Your Order!</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your subscription order <strong className="text-slate-900">{placedOrderId}</strong> has been processed successfully. An activation confirmation email has been sent to <strong className="text-slate-900">{email}</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Order Reference:</span>
                <span className="font-extrabold text-slate-900">{placedOrderId}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Total Paid:</span>
                <span className="font-extrabold text-[#f58220]">${placedOrderTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Activation Status:</span>
                <span className="font-extrabold text-emerald-600">INSTANTLY ACTIVATED</span>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <Link
                href="/dashboard"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 text-center block cursor-pointer"
              >
                View My Dashboard &amp; Subscriptions →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Error Toast Notification at Bottom Left */}
      {checkoutError && (
        <div className="fixed bottom-6 left-6 z-[100] max-w-md w-auto px-5 py-4 rounded-2xl bg-[#0c1826]/95 backdrop-blur-md text-white border-2 border-red-500 shadow-2xl flex items-center justify-between gap-4 animate-scale-up">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-black text-sm shrink-0 border border-red-500/40">
              ⚠️
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-red-400 uppercase tracking-widest block mb-0.5">
                CHECKOUT ERROR
              </span>
              <span className="font-bold text-xs text-slate-100 leading-snug">
                {checkoutError}
              </span>
            </div>
          </div>
          <button
            onClick={() => setCheckoutError(null)}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white font-black text-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Mandatory Login Modal for Guests */}
      {mounted && !currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-md w-full overflow-hidden text-slate-100 p-8 sm:p-10 space-y-6 text-center animate-scale-up">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00a3da] to-[#f58220] text-white flex items-center justify-center text-3xl mx-auto shadow-lg">
              🔐
            </div>
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Authentication Required</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                You must be logged in to proceed with your checkout and subscription activation. Please sign in or create an account to continue.
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <Link
                href="/login?redirect=/checkout"
                className="w-full block py-3 rounded-2xl bg-gradient-to-r from-[#00a3da] to-[#f58220] text-white font-black text-xs uppercase tracking-wider shadow-lg hover:opacity-90 transition-all text-center cursor-pointer"
              >
                Log In to Account
              </Link>
              <Link
                href="/register?redirect=/checkout"
                className="w-full block py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all text-center cursor-pointer border border-slate-700"
              >
                Create New Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
    </PayPalScriptProvider>
  );
}
