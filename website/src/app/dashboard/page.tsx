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
  fetchUserActiveDevices,
  disconnectUserDevice,
  reconnectUserDevice,
  fetchAdminPlans,
  UserSubscriptionStatus,
  UserDeviceItem,
  AdminPlan,
} from "@/utils/adminApi";

export default function DashboardPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: "Taizul Islam",
    email: "mdtaizulislam50@gmail.com",
    provider: "google",
  });

  const [subStatus, setSubStatus] = useState<UserSubscriptionStatus | null>(null);
  const [activeDevices, setActiveDevices] = useState<UserDeviceItem[]>([]);
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [reconnectingId, setReconnectingId] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadUserSubAndDevices(currentUser.email);
    } else {
      loadUserSubAndDevices("mdtaizulislam50@gmail.com");
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadUserSubAndDevices = async (userEmail: string) => {
    const [sub, devs, allPlans] = await Promise.all([
      fetchUserActiveSubscription(userEmail),
      fetchUserActiveDevices(userEmail),
      fetchAdminPlans(),
    ]);
    if (sub) setSubStatus(sub);
    if (devs) setActiveDevices(devs);
    if (allPlans) setPlans(allPlans);
  };

  const handleDisconnect = async (deviceId: string) => {
    setDisconnectingId(deviceId);
    const success = await disconnectUserDevice(user.email, deviceId);
    setDisconnectingId(null);
    if (success) {
      setActiveDevices((prev) =>
        prev.map((d) => (d.device_id === deviceId ? { ...d, is_active: false } : d))
      );
    }
  };

  const handleReconnect = async (deviceId: string) => {
    setReconnectingId(deviceId);
    const res = await reconnectUserDevice(user.email, deviceId);
    setReconnectingId(null);
    if (res.success) {
      setActiveDevices((prev) =>
        prev.map((d) => (d.device_id === deviceId ? { ...d, is_active: true } : d))
      );
    } else {
      alert(res.message || "Could not connect device.");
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
            alt="Customer Portal Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Customer <span className="text-[#f58220] italic">Portal</span>
          </h1>

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80">
            <Link href="/" className="hover:text-white transition-colors">
              Home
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
            <span className="text-[#f58220]">Dashboard</span>
          </div>
        </div>
      </section>

      {/* Main Dashboard Layout Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: User Profile & Navigation Sidebar */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <UserSidebar
                activeItem="dashboard"
                onLogoutClick={() => setIsLogoutModalOpen(true)}
              />
            </div>

            {/* Right Column: Main Dashboard Panel */}
            <div className="lg:col-span-8 space-y-8">
              {/* Welcome Banner Card */}
              <div className="rounded-3xl bg-gradient-to-r from-[#212f41] via-[#28374a] to-[#3a495b] text-white p-8 sm:p-10 shadow-xl border border-white/10 relative overflow-hidden">
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                  Hello, <span className="text-[#f58220]">{user.name}!</span>
                </h2>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                  Welcome back to your Multicable BD dashboard. Everything you need to manage your
                  streaming experience and active devices is right here.
                </p>
              </div>

              {/* New User Welcome / Choose Plan Banner */}
              {subStatus && (!subStatus.has_active_subscription && subStatus.status === "None") && (
                <div className="rounded-3xl bg-gradient-to-r from-[#00a3da]/90 via-[#0082b4] to-[#f58220]/90 border border-cyan-500/30 p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 text-2xl">
                      🚀
                    </div>
                    <div>
                      <h4 className="text-base font-black text-white">Welcome to Proyazan Media!</h4>
                      <p className="text-xs text-cyan-100 mt-0.5">Explore our streaming packages and start your 7-day free trial or choose a plan to begin watching.</p>
                    </div>
                  </div>
                  <Link
                    href="/packages"
                    className="px-6 py-3 rounded-2xl bg-white text-[#0c1826] font-black text-xs uppercase tracking-wider shadow-lg hover:bg-slate-100 transition-all cursor-pointer shrink-0"
                  >
                    Explore Packages
                  </Link>
                </div>
              )}

              {/* Expired Subscription Warning Banner */}
              {subStatus && subStatus.status === "Expired" && (
                <div className="rounded-3xl bg-gradient-to-r from-rose-900/80 via-rose-800/90 to-rose-900/80 border border-rose-500/40 p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 text-2xl">
                      ⚠️
                    </div>
                    <div>
                      <h4 className="text-base font-black text-white">Your Free Trial or Subscription Has Expired</h4>
                      <p className="text-xs text-rose-200 mt-0.5">Please renew or choose a streaming package plan to restore full access to live TV and VOD.</p>
                    </div>
                  </div>
                  <Link
                    href="/packages"
                    className="px-6 py-3 rounded-2xl bg-white text-rose-700 font-black text-xs uppercase tracking-wider shadow-lg hover:bg-rose-50 transition-all cursor-pointer shrink-0"
                  >
                    Renew Plan Now
                  </Link>
                </div>
              )}

              {/* 4 Stat Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {/* Stat 1: Total Subscriptions */}
                <Link
                  href="/subscriptions"
                  className="rounded-3xl bg-[#233143] text-white p-5 flex flex-col items-center justify-center text-center shadow-lg hover:-translate-y-1 transition-transform min-h-[140px] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-2xl bg-white/10 text-slate-200 flex items-center justify-center mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    ACTIVE PLAN
                  </span>
                  <span className="text-sm font-black text-white truncate max-w-full">
                    {subStatus?.has_active_subscription ? subStatus.plan_name : "None"}
                  </span>
                </Link>

                {/* Stat 2: Devices Limit */}
                <div className="rounded-3xl bg-[#16a34a] text-white p-5 flex flex-col items-center justify-center text-center shadow-lg hover:-translate-y-1 transition-transform min-h-[140px]">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider block mb-1">
                    DEVICE ALLOWANCE
                  </span>
                  <span className="text-2xl font-black text-white">
                    {activeDevices.length} / {subStatus?.devices_limit || 0}
                  </span>
                </div>

                {/* Stat 3: Days Remaining */}
                <div className="rounded-3xl bg-[#ea580c] text-white p-5 flex flex-col items-center justify-center text-center shadow-lg hover:-translate-y-1 transition-transform min-h-[140px]">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider block mb-1">
                    DAYS REMAINING
                  </span>
                  <span className="text-2xl font-black text-white">
                    {subStatus?.days_remaining || 0} Days
                  </span>
                </div>

                {/* Stat 4: Status */}
                <div className="rounded-3xl bg-[#253244] text-white p-5 flex flex-col items-center justify-center text-center shadow-lg hover:-translate-y-1 transition-transform min-h-[140px]">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider block mb-1">
                    SERVICE STATUS
                  </span>
                  <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/80 text-white">
                    {subStatus?.has_active_subscription ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>
              </div>

              {/* Xtream Playlist Credentials Card */}
              {subStatus?.has_active_subscription && (
                <div className="rounded-3xl bg-gradient-to-br from-[#101e2e] to-[#1c2e44] text-white shadow-2xl border border-slate-700/80 p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-700/80">
                    <div>
                      <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
                        SMART TV & IPTV APP CONNECTION
                      </span>
                      <h3 className="text-xl font-black text-white">Your Xtream Playlist Credentials</h3>
                      <p className="text-xs text-slate-300 mt-1">
                        Use these dedicated subscriber credentials to connect your Android TV app, IPTV Smarters Pro, IBO Player, or VLC.
                      </p>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
                      Ready to Stream
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Server URL */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Server / Portal URL</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-orange-400 truncate">{subStatus.server_url || "https://orbixaio.com:443"}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(subStatus.server_url || "https://orbixaio.com:443");
                            alert("Server URL copied to clipboard!");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase transition-colors cursor-pointer shrink-0"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    {/* Username */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Xtream Username</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-emerald-400 font-bold tracking-wide">{subStatus.xtream_username || "mc_sub_user"}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(subStatus.xtream_username || "");
                            alert("Username copied to clipboard!");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase transition-colors cursor-pointer shrink-0"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    {/* Password */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Xtream Password</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-emerald-400 font-bold tracking-wide">{subStatus.xtream_password || "••••••••"}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(subStatus.xtream_password || "");
                            alert("Password copied to clipboard!");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase transition-colors cursor-pointer shrink-0"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    {/* Expiry & Connections */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Subscription Validity</span>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">Expires: <strong className="text-white">{subStatus.end_date ? new Date(subStatus.end_date).toLocaleDateString() : "N/A"}</strong></span>
                        <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-extrabold text-[10px]">Max {subStatus.max_connections || subStatus.devices_limit || 1} Device(s)</span>
                      </div>
                    </div>
                  </div>

                  {/* M3U Playlist Quick Link */}
                  <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <strong className="text-orange-300 block mb-0.5">Quick IPTV App Setup Instructions:</strong>
                      <span className="text-slate-300">Open your Smart TV app (IPTV Smarters, IBO Player, XCIPTV), select <strong>Xtream Codes API Login</strong>, and enter the Server URL, Username, and Password above.</span>
                    </div>
                    <button
                      onClick={() => {
                        const m3u = `${subStatus.server_url || "https://orbixaio.com:443"}/get.php?username=${subStatus.xtream_username}&password=${subStatus.xtream_password}&type=m3u_plus`;
                        navigator.clipboard.writeText(m3u);
                        alert("M3U Playlist URL copied to clipboard!");
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#f58220] hover:bg-[#e0751a] text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all shrink-0 cursor-pointer"
                    >
                      🔗 Copy M3U URL
                    </button>
                  </div>
                </div>
              )}

              {/* Active Streaming Devices Management Card */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
                      LIVE DEVICE SESSION MONITOR
                    </span>
                    <h3 className="text-lg font-black text-slate-900">Active Streaming Devices</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Manage connected devices streaming on your account. You can disconnect a device to free up a slot anytime.
                    </p>
                  </div>

                  <div className="px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-[#f58220] font-black text-xs uppercase tracking-wider shrink-0">
                    {activeDevices.filter((d) => d.is_active).length} / {subStatus?.devices_limit || 1} DEVICES USED
                  </div>
                </div>

                {activeDevices.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-bold uppercase tracking-wider space-y-1">
                    <div>No streaming devices registered right now.</div>
                    <div className="text-[10px] font-normal text-slate-400">Launch the Multicable TV App or Web Player to begin streaming.</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeDevices.map((dev) => (
                      <div
                        key={dev.device_id}
                        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs transition-all ${
                          dev.is_active
                            ? "bg-slate-50 border-slate-200"
                            : "bg-slate-100/60 border-slate-200/60 opacity-80"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black shrink-0 ${
                            dev.is_active ? "bg-[#0c1826] text-white" : "bg-slate-300 text-slate-600"
                          }`}>
                            📺
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-sm">
                                {dev.device_name}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                                dev.is_active
                                  ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
                                  : "bg-slate-200 text-slate-600 border border-slate-300"
                              }`}>
                                {dev.is_active ? "Active" : "Inactive"}
                              </span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
                              Type: {dev.device_type} • Last Active: {dev.last_ping_at ? new Date(dev.last_ping_at).toLocaleTimeString() : "Just now"}
                            </span>
                          </div>
                        </div>

                        {dev.is_active ? (
                          <button
                            onClick={() => handleDisconnect(dev.device_id)}
                            disabled={disconnectingId === dev.device_id}
                            className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {disconnectingId === dev.device_id ? "Disconnecting..." : "Disconnect Device"}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReconnect(dev.device_id)}
                            disabled={reconnectingId === dev.device_id}
                            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {reconnectingId === dev.device_id ? "Connecting..." : "Connect Device"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All Subscription Packages & Active Plan Section */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
                      SUBSCRIPTION CATALOG &amp; PRICING
                    </span>
                    <h3 className="text-lg font-black text-slate-900">Available Subscription Packages</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Explore all available streaming packages. Your currently active plan is highlighted below.
                    </p>
                  </div>
                  <Link
                    href="/packages"
                    className="px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#f58220] font-extrabold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    View All Plans <span>→</span>
                  </Link>
                </div>

                {plans.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    Loading subscription plans...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plans.map((plan) => {
                      const isActivePlan =
                        plan.id === subStatus?.plan_id ||
                        plan.name.toLowerCase() === subStatus?.plan_name?.toLowerCase();

                      return (
                        <div
                          key={plan.id}
                          className={`rounded-2xl p-5 border flex flex-col justify-between transition-all relative overflow-hidden ${
                            isActivePlan
                              ? "bg-gradient-to-br from-orange-50/80 via-white to-amber-50/50 border-[#f58220] ring-2 ring-[#f58220]/20 shadow-lg"
                              : "bg-slate-50 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          {isActivePlan && (
                            <div className="absolute top-0 right-0 bg-[#f58220] text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl shadow-xs">
                              ⭐ Active Plan
                            </div>
                          )}

                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-extrabold text-slate-900 text-base">{plan.name}</h4>
                              <span className="text-lg font-black text-[#f58220]">
                                ${plan.price.toFixed(2)}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 line-clamp-2 mb-4">
                              {plan.description}
                            </p>

                            <div className="space-y-1.5 text-[11px] font-bold text-slate-700 mb-4">
                              <div className="flex items-center gap-2">
                                <span className="text-emerald-500">✓</span>
                                <span>{plan.devices_count} Concurrent Device(s)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-emerald-500">✓</span>
                                <span>{plan.duration_months} Month(s) Duration</span>
                              </div>
                              {plan.features?.slice(0, 3).map((feat, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <span className="text-emerald-500">✓</span>
                                  <span>{feat}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {isActivePlan ? "Currently Active" : "Available Plan"}
                            </span>
                            <Link
                              href="/checkout"
                              className={`px-3.5 py-1.5 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-colors ${
                                isActivePlan
                                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                                  : "bg-[#0c1826] hover:bg-[#1b2533] text-white"
                              }`}
                            >
                              {isActivePlan ? "Manage / Renew" : "Select Plan"}
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom 2 Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profile Data Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-8 text-center flex flex-col items-center justify-between min-h-[240px]">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 012-2h2a2 2 0 012 2v1m-6 0h6" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#101e2e] mb-2">
                      Profile Data
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6">
                      Manage your personal information, addresses and contact details.
                    </p>
                  </div>
                  <Link
                    href="/profile-info"
                    className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs uppercase tracking-wider transition-colors text-center block"
                  >
                    EDIT INFORMATION
                  </Link>
                </div>

                {/* Security Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-8 text-center flex flex-col items-center justify-between min-h-[240px]">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mb-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457-.39-2.823-1.07-4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#101e2e] mb-2">
                      Security
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed mb-6">
                      Update your password regularly to keep your streaming account safe.
                    </p>
                  </div>
                  <Link
                    href="/security"
                    className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs uppercase tracking-wider transition-colors text-center block"
                  >
                    RESET PASSWORD
                  </Link>
                </div>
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
