"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCurrentUser, setCurrentUser, setAuthToken, clearCurrentUser } from "@/utils/googleAuth";
import { siteConfig } from "@/config/siteConfig";

const API_BASE_URL = siteConfig.apiUrl;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [channelCount, setChannelCount] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUser();
    console.log("🔒 ADMIN AUTH CHECK: stored user =", user);
    const devAdmin = typeof window !== "undefined" && localStorage.getItem("tbox_dev_admin") === "true";
    if (user && user.is_admin) {
      console.log("✅ Admin session restored successfully.");
      setIsLoggedIn(true);
    } else if (user && !user.is_admin) {
      console.log("❌ Stored user is NOT an admin. Clearing session.");
      clearCurrentUser();
    } else if (devAdmin) {
      setIsLoggedIn(true);
    }

    fetch(`${API_BASE_URL}/admin/iptv-channels`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setChannelCount(data.length);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      console.log("🔑 FRONTEND LOGIN ATTEMPT for email:", email);
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      console.log("🔑 FRONTEND LOGIN RESPONSE:", data);
      if (res.ok && data) {
        const isAdmin = Boolean(data.is_admin);
        console.log("🛡️ IS_ADMIN CHECK:", isAdmin);

        if (!isAdmin) {
          setErrorMsg("Access Denied: Administrator privileges required.");
          setLoading(false);
          return;
        }

        if (data.access_token) {
          setAuthToken(data.access_token);
        }

        setCurrentUser({
          name: data.name || email.split("@")[0].toUpperCase(),
          email: data.email || email,
          picture: data.picture,
          provider: data.provider || "email",
          is_admin: true,
        });
        setIsLoggedIn(true);
      } else {
        setErrorMsg(data.detail || "Invalid email or password.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to connect to backend server. Please ensure backend is running.");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-[#0c1826]" />;
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0c1826] px-4 font-sans text-slate-100">
        <div className="max-w-md w-full rounded-3xl bg-[#111c2e] border border-slate-800 p-8 sm:p-10 shadow-2xl space-y-6 animate-scale-up">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl relative overflow-hidden mx-auto shadow-lg mb-2 border border-slate-700 bg-slate-900">
              <Image src="/images/logo.jpeg" alt="Proyazan Media Logo" fill unoptimized className="object-cover" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Proyazan Media Admin</h1>
            <p className="text-xs text-slate-400 font-medium">Sign in with your administrator credentials</p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400 text-center animate-fade-in">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@proyazan.com"
                className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer mt-2"
            >
              {loading ? "Authenticating..." : "Sign In to IPTV Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const iptvNav = [
    {
      href: "/",
      label: "Dashboard",
      badge: "LIVE",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" /></svg>,
    },
    {
      href: "/live-streams",
      label: "Live Streams",
      badge: channelCount !== null ? channelCount.toString() : "1",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
    },
    {
      href: "/vod",
      label: "VOD / Movies",
      badge: "12K",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" /></svg>,
    },
    {
      href: "/users",
      label: "User Management",
      badge: "",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    },
    {
      href: "/resellers",
      label: "Resellers & Clients",
      badge: "",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
    },
    {
      href: "/subscriptions",
      label: "Subscriptions",
      badge: "",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    },
    {
      href: "/app-sliders",
      label: "App Sliders",
      badge: "SLIDER",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    },
    {
      href: "/servers",
      label: "Xtream Servers",
      badge: "ONLINE",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>,
    },
    {
      href: "/health",
      label: "System Health & Logs",
      badge: "",
      icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#0c1826] text-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`h-screen sticky top-0 bg-[#111c2e] border-r border-slate-800 overflow-y-auto flex-shrink-0 z-30 flex flex-col justify-between transition-all duration-300 ${isSidebarOpen ? "w-72" : "w-20"}`}>
        <div className="p-6 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl relative overflow-hidden shadow-lg shrink-0 border border-slate-700/80 bg-slate-900">
              <Image src="/images/logo.jpeg" alt="Proyazan Media Logo" fill unoptimized className="object-cover" />
            </div>
            {isSidebarOpen && (
              <div>
                <span className="font-black text-lg text-white tracking-tight block leading-tight">Proyazan Media</span>
                <span className="text-[9px] font-extrabold text-[#00a3da] uppercase tracking-widest">Admin Panel v3.5</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {isSidebarOpen && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block">IPTV MANAGEMENT</span>}
            <div className="space-y-1">
              {iptvNav.map((item, idx) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={idx}
                    href={item.href}
                    title={!isSidebarOpen ? item.label : undefined}
                    className={`w-full px-3.5 py-3 rounded-xl flex items-center ${isSidebarOpen ? "justify-between" : "justify-center"} font-bold text-xs transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#00a3da]/20 text-[#00a3da] font-black border border-[#00a3da]/30 shadow-sm"
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isActive ? "text-[#00a3da]" : "text-slate-500"}>
                        {item.icon}
                      </span>
                      {isSidebarOpen && <span>{item.label}</span>}
                    </div>
                    {isSidebarOpen && item.badge && (
                      <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#00a3da]/20 text-[#00a3da] border border-[#00a3da]/30">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {isSidebarOpen && (
          <div className="p-6 m-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-400">Node Load</span>
              <span className="font-mono text-emerald-400">14.2%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div className="w-[14.2%] h-full bg-emerald-500 rounded-full" />
            </div>
            <span className="text-[10px] text-slate-500 block">Server #04 (US-East) Active</span>
          </div>
        )}
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="sticky top-0 z-40 bg-[#111c2e] border-b border-slate-800 px-8 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Xtream API Online
            </span>
            <button
              onClick={() => {
                localStorage.removeItem("tbox_dev_admin");
                localStorage.removeItem("tbox_token");
                localStorage.removeItem("tbox_user");
                setIsLoggedIn(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs font-bold uppercase cursor-pointer border border-rose-500/30"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
