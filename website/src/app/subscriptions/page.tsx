"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import LogoutModal from "@/components/LogoutModal";
import UserSidebar from "@/components/UserSidebar";
import { getCurrentUser, UserProfile } from "@/utils/googleAuth";
import {
  fetchUserActiveSubscription,
  UserSubscriptionStatus,
} from "@/utils/adminApi";

export default function SubscriptionsPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: "Taizul Islam",
    email: "mdtaizulislam50@gmail.com",
    provider: "google",
  });
  const [subStatus, setSubStatus] = useState<UserSubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadSub(currentUser.email);
    } else {
      loadSub("mdtaizulislam50@gmail.com");
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadSub = async (email: string) => {
    setLoading(true);
    const sub = await fetchUserActiveSubscription(email);
    if (sub) setSubStatus(sub);
    setLoading(false);
  };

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

  return (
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
            alt="My Subscriptions Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            My <span className="text-[#f58220] italic">Subscriptions</span>
          </h1>

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <svg
              className="w-3.5 h-3.5 text-[#f58220]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span className="text-[#f58220]">Service List</span>
          </div>
        </div>
      </section>

      {/* Main Subscriptions Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: User Profile & Navigation Sidebar */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <UserSidebar
                activeItem="subscriptions"
                onLogoutClick={() => setIsLogoutModalOpen(true)}
              />
            </div>

            {/* Right Column: Subscription Content Cards */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Subscription Auto-Renewal Hub Card */}
              <div className="rounded-3xl bg-gradient-to-r from-[#1d2938] via-[#243547] to-[#1d2938] text-white p-8 shadow-2xl border border-white/10 flex flex-col md:flex-row items-stretch justify-between gap-6">
                {/* Left Text */}
                <div className="max-w-md">
                  <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 mb-3 shadow-sm">
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                    <span>HASSLE-FREE AUTO-RECURRING SYSTEM</span>
                  </span>

                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight mb-3">
                    Subscription <span className="text-emerald-400">Auto-Renewal Hub</span>
                  </h2>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Subscriptions with auto-renewal enabled will automatically renew at the end of
                    each billing cycle using your saved payment method. You have full control to
                    toggle renewal ON or OFF anytime with zero penalty.
                  </p>
                </div>

                {/* Right 2 Side Widgets Grid */}
                <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                  {/* Widget 1: Auto-Renewing */}
                  <div className="p-4.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md shrink-0 flex flex-col justify-between min-w-[140px]">
                    <span className="text-[10px] font-extrabold text-slate-300 tracking-widest uppercase mb-2 block">
                      AUTO-RENEWING
                    </span>
                    <div className="text-3xl font-black text-emerald-400 my-1">
                      {subStatus?.has_active_subscription ? 1 : 0} <span className="text-slate-400 text-xs font-normal">/ {subStatus?.has_active_subscription ? 1 : 0} active</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1 mt-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{subStatus?.auto_renew ? "Auto-Renew ON" : "Manual Renewals"}</span>
                    </span>
                  </div>

                  {/* Widget 2: Payment Method */}
                  <div className="p-4.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md shrink-0 flex flex-col justify-between min-w-[160px]">
                    <span className="text-[10px] font-extrabold text-slate-300 tracking-widest uppercase mb-2 block">
                      PAYMENT METHOD
                    </span>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-100 my-1">
                      <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span>Saved at Checkout</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block mb-1">Stripe &amp; PayPal</span>
                    <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-1 mt-1">
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                      <span>256-bit Vaulted</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. My Subscriptions Table Card */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden">
                {/* Header */}
                <div className="p-6 sm:p-8 flex items-center gap-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-[#2b384c] text-white flex items-center justify-center shrink-0 shadow-md">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#101e2e]">
                    My Subscriptions
                  </h3>
                </div>

                {/* Table Header Bar */}
                <div className="bg-slate-50/80 border-b border-slate-200/80 px-6 sm:px-8 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-1">#</div>
                  <div className="col-span-5 sm:col-span-4">PACKAGE DETAILS</div>
                  <div className="col-span-3">VALIDITY</div>
                  <div className="col-span-2">STATUS</div>
                  <div className="col-span-1 sm:col-span-2 text-right">ACTIONS</div>
                </div>

                {/* Subscriptions Table Body */}
                {loading ? (
                  <div className="p-12 text-center text-slate-400 font-medium text-xs sm:text-sm">
                    Loading subscription details...
                  </div>
                ) : !subStatus || !subStatus.has_active_subscription ? (
                  <div className="p-12 text-center text-slate-400 font-medium text-xs sm:text-sm">
                    No active subscriptions found.
                  </div>
                ) : (
                  <div className="px-6 sm:px-8 py-6">
                    <div className="grid grid-cols-12 gap-4 items-center text-xs sm:text-sm font-medium">
                      <div className="col-span-1 font-mono text-slate-500">#{subStatus.subscription_id}</div>
                      <div className="col-span-5 sm:col-span-4 font-black text-slate-900">{subStatus.plan_name}</div>
                      <div className="col-span-3 font-semibold text-slate-700 text-xs">
                        {formatDate(subStatus.start_date)} → {formatDate(subStatus.end_date)}
                      </div>
                      <div className="col-span-2">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-[10px] uppercase tracking-wider">
                          {subStatus.status}
                        </span>
                      </div>
                      <div className="col-span-1 sm:col-span-2 text-right">
                        <span className="text-xs font-bold text-[#f58220]">Active</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </main>
  );
}
