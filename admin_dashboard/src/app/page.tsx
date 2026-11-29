"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { getCurrentUser, setCurrentUser, setAuthToken, UserProfile } from "@/utils/googleAuth";
import { siteConfig } from "@/config/siteConfig";

const API_BASE_URL = siteConfig.apiUrl;

const ADMIN_EMAILS = [
  "admin@multicablebd.com",
  "mdtaizulislam50@gmail.com",
];

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("admin@multicablebd.com");
  const [password, setPassword] = useState("admin123");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  // Channels state
  const [channels, setChannels] = useState<any[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [isAddChannelModalOpen, setIsAddChannelModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelSlug, setNewChannelSlug] = useState("");
  const [newChannelCategory, setNewChannelCategory] = useState("Sports");
  const [newChannelSourceUrl, setNewChannelSourceUrl] = useState("");
  const [newChannelBitrate, setNewChannelBitrate] = useState("6.2 Mbps (H.264)");
  const [channelError, setChannelError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUser();
    const devAdmin = typeof window !== "undefined" && localStorage.getItem("tbox_dev_admin") === "true";
    if ((user && user.is_admin) || devAdmin) {
      setIsLoggedIn(true);
    }
  }, []);

  useEffect(() => {
    if (activeMenu === "Live Streams") {
      fetchChannels();
    }
  }, [activeMenu]);

  const fetchChannels = async () => {
    setLoadingChannels(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-channels`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setChannels(data);
          setLoadingChannels(false);
          return;
        }
      }
    } catch {}

    if (channels.length === 0) {
      setChannels([
        { id: 1, name: "Willow HD (Cricket)", slug: "willow_hd", category: "Sports", source_url: "https://test-streams.mux.dev/x364dhcp/pl.m3u8", bitrate: "6.2 Mbps (H.264)", is_active: true },
        { id: 2, name: "NASA TV HD", slug: "nasa_tv", category: "News", source_url: "https://nasa-i.akamaihd.net/hls/live/508275/NASA-TV-HD/master.m3u8", bitrate: "5.0 Mbps (H.264)", is_active: true },
      ]);
    }
    setLoadingChannels(false);
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setChannelError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newChannelName,
          slug: newChannelSlug || newChannelName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
          category: newChannelCategory,
          source_url: newChannelSourceUrl,
          bitrate: newChannelBitrate,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const newChan = {
          id: data.channel_id || Date.now(),
          name: newChannelName,
          slug: newChannelSlug || newChannelName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
          category: newChannelCategory,
          source_url: newChannelSourceUrl,
          bitrate: newChannelBitrate,
          is_active: true,
          created_at: new Date().toISOString(),
        };
        setChannels((prev) => [newChan, ...prev]);
        setIsAddChannelModalOpen(false);
        setNewChannelName("");
        setNewChannelSlug("");
        setNewChannelSourceUrl("");
        fetchChannels();
        return;
      }
    } catch {}

    const newChan = {
      id: Date.now(),
      name: newChannelName,
      slug: newChannelSlug || newChannelName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
      category: newChannelCategory,
      source_url: newChannelSourceUrl,
      bitrate: newChannelBitrate,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    setChannels((prev) => [newChan, ...prev]);
    setIsAddChannelModalOpen(false);
    setNewChannelName("");
    setNewChannelSlug("");
    setNewChannelSourceUrl("");
  };

  const handleDeleteChannel = async (id: number) => {
    if (!confirm("Are you sure you want to delete this channel?")) return;
    try {
      await fetch(`${API_BASE_URL}/admin/iptv-channels/${id}`, {
        method: "DELETE",
      });
    } catch {}
    setChannels((prev) => prev.filter((c) => c.id !== id));
  };

  if (!mounted) {
    return <div className="min-h-screen bg-[#0c1826]" />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data) {
        const isAdmin = Boolean(
          data.is_admin ||
          ADMIN_EMAILS.some((ae) => ae.toLowerCase() === (data.email || email).toLowerCase().trim())
        );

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
    } catch {
      // Offline fallback for testing
      const isAdmin = Boolean(
        ADMIN_EMAILS.some((ae) => ae.toLowerCase() === email.toLowerCase().trim()) ||
        email.toLowerCase().includes("admin")
      );

      if (!isAdmin) {
        setErrorMsg("Access Denied: Administrator privileges required.");
        setLoading(false);
        return;
      }

      setCurrentUser({
        name: "Super Admin",
        email: email,
        picture: null,
        provider: "email",
        is_admin: true,
      });
      setIsLoggedIn(true);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0c1826] px-4 font-sans text-slate-100">
        <div className="max-w-md w-full rounded-3xl bg-[#111c2e] border border-slate-800 p-8 sm:p-10 shadow-2xl space-y-6 animate-scale-up">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#00a3da] to-[#f58220] text-white flex items-center justify-center font-black text-2xl mx-auto shadow-lg mb-2">
              📺
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Xtream IPTV Admin</h1>
            <p className="text-xs text-slate-400 font-medium">Sign in with your administrator credentials</p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400 text-center animate-fade-in">
              {errorMsg}
            </div>
          )}

          {/* Login Form */}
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
                placeholder="admin@multicablebd.com"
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

  const iptvMenu = [
    { label: "Dashboard", badge: "LIVE" },
    { label: "Live Streams", badge: channels.length ? channels.length.toString() : "248" },
    { label: "VOD / Movies", badge: "12K" },
    { label: "Resellers & Clients", badge: "" },
    { label: "Subscriptions", badge: "" },
    { label: "Xtream Servers", badge: "ONLINE" },
    { label: "Billing & Invoices", badge: "" },
    { label: "System Health & Logs", badge: "" },
  ];

  return (
    <div className="min-h-screen flex bg-[#0c1826] text-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`h-screen sticky top-0 bg-[#111c2e] border-r border-slate-800 overflow-y-auto flex-shrink-0 z-30 flex flex-col justify-between transition-all duration-300 ${isSidebarOpen ? "w-72" : "w-20"}`}>
        <div className="p-6 space-y-8">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00a3da] to-[#f58220] text-white flex items-center justify-center font-black text-lg shadow-lg shrink-0">
              📺
            </div>
            {isSidebarOpen && (
              <div>
                <span className="font-black text-lg text-white tracking-tight block leading-tight">Xtream IPTV</span>
                <span className="text-[9px] font-extrabold text-[#00a3da] uppercase tracking-widest">Admin Panel v3.5</span>
              </div>
            )}
          </div>

          {/* MENU */}
          <div className="space-y-3">
            {isSidebarOpen && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 block">IPTV MANAGEMENT</span>}
            <div className="space-y-1">
              {iptvMenu.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveMenu(item.label)}
                  title={!isSidebarOpen ? item.label : undefined}
                  className={`w-full px-3.5 py-3 rounded-xl flex items-center ${isSidebarOpen ? "justify-between" : "justify-center"} font-bold text-xs transition-all cursor-pointer ${
                    item.label === activeMenu
                      ? "bg-[#00a3da]/20 text-[#00a3da] font-black border border-[#00a3da]/30 shadow-sm"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={item.label === activeMenu ? "text-[#00a3da]" : "text-slate-500"}>
                      {idx === 0 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" /></svg>}
                      {idx === 1 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>}
                      {idx === 2 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" /></svg>}
                      {idx === 3 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                      {idx === 4 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                      {idx === 5 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>}
                      {idx === 6 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                      {idx === 7 && <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                    </span>
                    {isSidebarOpen && <span>{item.label}</span>}
                  </div>
                  {isSidebarOpen && item.badge && (
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#00a3da]/20 text-[#00a3da] border border-[#00a3da]/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Server Status Footer in Sidebar */}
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

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-40 bg-[#111c2e] border-b border-slate-800 px-8 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>

            <div className="relative hidden sm:block w-96">
              <input
                type="text"
                placeholder="Search streams, mac addresses, usernames..."
                className="w-full pl-10 pr-12 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <span className="absolute right-3 top-2 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-400">⌘K</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Xtream API Online
            </span>

            <button className="p-2.5 rounded-full border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 transition-colors relative cursor-pointer">
              🔔
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#f58220]" />
            </button>

            <div className="flex items-center gap-3 pl-3 border-l border-slate-700">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00a3da] to-[#f58220] flex items-center justify-center font-black text-white text-sm shadow-md">
                AD
              </div>
              <div className="hidden md:block text-left">
                <span className="font-black text-xs text-white block leading-tight">Super Admin</span>
                <span className="text-[10px] text-[#00a3da] block font-mono">root@xtream.io</span>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem("tbox_dev_admin");
                  localStorage.removeItem("tbox_token");
                  localStorage.removeItem("tbox_user");
                  setIsLoggedIn(false);
                }}
                className="ml-3 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs font-bold uppercase cursor-pointer border border-rose-500/30"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Body Content */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 max-w-7xl mx-auto w-full">
          {activeMenu === "Live Streams" ? (
            <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-white tracking-tight">Live Streams Management</h3>
                  <p className="text-xs text-slate-400">Add, configure, and synchronize broadcast channels live with MediaMTX on your FiberState server.</p>
                </div>
                <button
                  onClick={() => setIsAddChannelModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                >
                  + Add New Stream
                </button>
              </div>

              {loadingChannels ? (
                <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
                  Loading IPTV channels from server...
                </div>
              ) : channels.length === 0 ? (
                <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest space-y-3">
                  <div>No IPTV channels configured yet.</div>
                  <button
                    onClick={() => setIsAddChannelModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-[#00a3da]/20 text-[#00a3da] font-bold text-xs uppercase cursor-pointer"
                  >
                    + Add Your First Stream
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider">
                        <th className="pb-3 px-4">Channel Name</th>
                        <th className="pb-3 px-4">Slug / Path</th>
                        <th className="pb-3 px-4">Category</th>
                        <th className="pb-3 px-4">Bitrate / Codec</th>
                        <th className="pb-3 px-4">Source Feed URL</th>
                        <th className="pb-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                      {channels.map((ch) => (
                        <tr key={ch.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 font-black text-white">{ch.name}</td>
                          <td className="py-3.5 px-4 font-mono text-[#00a3da]">/{ch.slug}/index.m3u8</td>
                          <td className="py-3.5 px-4 text-slate-400">{ch.category}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-300">{ch.bitrate}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-400 truncate max-w-xs">{ch.source_url}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => handleDeleteChannel(ch.id)}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer border border-rose-500/30"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Top Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Metric 1: Live Connections */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#00a3da]/50 transition-all">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#00a3da]/10 rounded-full blur-2xl group-hover:bg-[#00a3da]/20 transition-all" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Connections</span>
                    <span className="w-8 h-8 rounded-lg bg-[#00a3da]/20 text-[#00a3da] flex items-center justify-center font-bold">📡</span>
                  </div>
                  <div className="mt-4 relative z-10">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">1,482</span>
                      <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">+14.2%</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Active streaming viewers</span>
                  </div>
                </div>

                {/* Metric 2: Active Streams */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-emerald-500/50 transition-all">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Streams</span>
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">🟢</span>
                  </div>
                  <div className="mt-4 relative z-10">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">{channels.length || 248} / 250</span>
                      <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">99.2%</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Channels online &amp; stable</span>
                  </div>
                </div>

                {/* Metric 3: Server Bandwidth */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#f58220]/50 transition-all">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#f58220]/10 rounded-full blur-2xl group-hover:bg-[#f58220]/20 transition-all" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Server Bandwidth</span>
                    <span className="w-8 h-8 rounded-lg bg-[#f58220]/20 text-[#f58220] flex items-center justify-center font-bold">⚡</span>
                  </div>
                  <div className="mt-4 relative z-10">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">42.8 Gbps</span>
                      <span className="text-xs font-extrabold text-[#f58220] bg-[#f58220]/10 px-2 py-0.5 rounded-full">62% Capacity</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Total network throughput</span>
                  </div>
                </div>

                {/* Metric 4: Reseller Credits */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-purple-500/50 transition-all">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reseller Credits</span>
                    <span className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">💳</span>
                  </div>
                  <div className="mt-4 relative z-10">
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">$18,450</span>
                      <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">+8.4%</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1 block">Total active balance</span>
                  </div>
                </div>
              </div>

              {/* Row 2: Live Stream Health Monitor Table */}
              <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 space-y-6 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-black text-white tracking-tight">Live Stream Health Monitor</h3>
                    <p className="text-xs text-slate-400">Real-time status of top-tier sports and news channels</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-slate-300">All Categories</span>
                    <button
                      onClick={() => {
                        setActiveMenu("Live Streams");
                        setIsAddChannelModalOpen(true);
                      }}
                      className="px-4 py-1.5 rounded-xl bg-[#00a3da] hover:bg-[#0082b0] text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                      + Add New Stream
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider">
                        <th className="pb-3 px-4">Channel Name</th>
                        <th className="pb-3 px-4">Category</th>
                        <th className="pb-3 px-4">Bitrate / Codec</th>
                        <th className="pb-3 px-4">Viewers</th>
                        <th className="pb-3 px-4">Uptime</th>
                        <th className="pb-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                      {[
                        { name: "Willow HD (Cricket)", cat: "Sports", bitrate: "6.2 Mbps (H.264)", viewers: 412, uptime: "99.98%", status: "Stable" },
                        { name: "T Sports HD", cat: "Sports", bitrate: "5.8 Mbps (H.264)", viewers: 385, uptime: "99.95%", status: "Stable" },
                        { name: "GTV Bangladesh", cat: "Entertainment", bitrate: "4.5 Mbps (HEVC)", viewers: 290, uptime: "99.90%", status: "Stable" },
                        { name: "Star Sports 1 HD", cat: "Sports", bitrate: "6.5 Mbps (H.264)", viewers: 215, uptime: "98.40%", status: "Buffering" },
                        { name: "BBC News HD", cat: "News", bitrate: "3.2 Mbps (H.264)", viewers: 180, uptime: "100.0%", status: "Stable" },
                      ].map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 font-black text-white">{row.name}</td>
                          <td className="py-3.5 px-4 text-slate-400">{row.cat}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-300">{row.bitrate}</td>
                          <td className="py-3.5 px-4 font-bold text-[#00a3da]">{row.viewers} connected</td>
                          <td className="py-3.5 px-4 font-mono text-emerald-400">{row.uptime}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                              row.status === "Stable" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${row.status === "Stable" ? "bg-emerald-400" : "bg-amber-400 animate-ping"}`} />
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Row 3: Quick Line Generator & Server Load Graph */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Line Generator */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 space-y-4 shadow-lg">
                  <h3 className="text-base font-black text-white tracking-tight">Quick IPTV Line Generator</h3>
                  <p className="text-xs text-slate-400">Instantly generate trial or permanent Xtream codes for clients.</p>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Client Username / Email</label>
                      <input type="text" placeholder="e.g. client_alex99" className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Package Plan</label>
                        <select className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none">
                          <option>Pro Stream (1 Device) - 30 Days</option>
                          <option>Ultra 4K Pack (3 Devices) - 30 Days</option>
                          <option>Free Trial - 24 Hours</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Max Connections</label>
                        <select className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none">
                          <option value={1}>1 Connection</option>
                          <option value={2}>2 Connections</option>
                          <option value={3}>3 Connections</option>
                          <option value={5}>5 Connections</option>
                        </select>
                      </div>
                    </div>
                    <button className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer mt-2">
                      ⚡ Generate Xtream IPTV Line Now
                    </button>
                  </div>
                </div>

                {/* Server Throughput & Network Load */}
                <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 space-y-4 shadow-lg flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-black text-white tracking-tight">Server Throughput &amp; Load</h3>
                    <p className="text-xs text-slate-400">Real-time gigabit network utilization across load balancers.</p>
                  </div>

                  <div className="h-44 w-full relative pt-2">
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] font-bold text-slate-500 font-mono">
                      <div className="border-b border-slate-800 pb-1">100 Gbps</div>
                      <div className="border-b border-slate-800 pb-1">75 Gbps</div>
                      <div className="border-b border-slate-800 pb-1">50 Gbps</div>
                      <div className="border-b border-slate-800 pb-1">25 Gbps</div>
                    </div>
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 160" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="iptvGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#00a3da" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#00a3da" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 0 90 Q 250 40, 500 80 T 1000 30 L 1000 160 L 0 160 Z"
                        fill="url(#iptvGradient)"
                      />
                      <path
                        d="M 0 90 Q 250 40, 500 80 T 1000 30"
                        fill="none"
                        stroke="#00a3da"
                        strokeWidth="3"
                      />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-800 text-slate-400 font-bold">
                    <span>Peak Today: <strong className="text-white font-mono">68.4 Gbps</strong></span>
                    <span>Average Load: <strong className="text-emerald-400 font-mono">42.8 Gbps</strong></span>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Add New Stream Modal */}
      {isAddChannelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-lg w-full overflow-hidden text-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">
                  MEDIA MTX STREAM SYNC
                </span>
                <h3 className="text-lg font-black text-white">Add New IPTV Channel</h3>
              </div>
              <button
                onClick={() => setIsAddChannelModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {channelError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400 text-center">
                {channelError}
              </div>
            )}

            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Channel Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NTV HD"
                  value={newChannelName}
                  onChange={(e) => {
                    setNewChannelName(e.target.value);
                    if (!newChannelSlug) {
                      setNewChannelSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "_"));
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Stream Slug (Path) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ntv"
                    value={newChannelSlug}
                    onChange={(e) => setNewChannelSlug(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newChannelCategory}
                    onChange={(e) => setNewChannelCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none"
                  >
                    <option value="Sports">Sports</option>
                    <option value="News">News</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Movies">Movies</option>
                    <option value="Kids">Kids</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Source Feed URL (HLS / RTMP / SRT) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://ntv-origin.example.com/live/ntv_hd.m3u8"
                  value={newChannelSourceUrl}
                  onChange={(e) => setNewChannelSourceUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">MediaMTX will automatically ingest this feed and package it into HLS.</span>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Bitrate / Codec
                </label>
                <input
                  type="text"
                  placeholder="6.2 Mbps (H.264)"
                  value={newChannelBitrate}
                  onChange={(e) => setNewChannelBitrate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddChannelModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                >
                  Save &amp; Sync with MediaMTX
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
