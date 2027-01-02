"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  AdminUser,
  UserSubscription,
  UserFullDetailsData,
  fetchUserFullDetails,
  disconnectAdminDeviceSession,
  toggleAdminDeviceSessionStatus,
} from "@/utils/adminApi";

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: number | null;
  userEmail?: string | null;
  onAssignPlan?: (user: AdminUser) => void;
  onEditUser?: (user: AdminUser) => void;
  onSuspendUser?: (user: AdminUser) => void;
  onToggleAdmin?: (user: AdminUser) => void;
}

export default function UserDetailsModal({
  isOpen,
  onClose,
  userId,
  userEmail,
  onAssignPlan,
  onEditUser,
  onSuspendUser,
  onToggleAdmin,
}: UserDetailsModalProps) {
  const [details, setDetails] = useState<UserFullDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "subscriptions" | "devices">("overview");

  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && userId) {
      loadFullDetails(userId);
    }
  }, [isOpen, userId]);

  const loadFullDetails = async (uid: number) => {
    setLoading(true);
    try {
      const data = await fetchUserFullDetails(uid);
      if (data) {
        setDetails(data);
      }
    } catch (err) {
      console.error("Failed to fetch user details:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const user = details?.user;
  const activeSub = details?.active_subscription || details?.subscriptions[0];
  const subscriptions = details?.subscriptions || [];
  const allDevices = details?.device_sessions || [];
  const activeDevices = allDevices.filter((d) => d.is_active);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleToggleDeviceStatus = async (sessionId: number) => {
    setDisconnectingId(sessionId);
    const ok = await toggleAdminDeviceSessionStatus(sessionId);
    setDisconnectingId(null);
    if (ok && userId) {
      loadFullDetails(userId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-100 animate-scale-up">
        {/* Modal Header */}
        <div className="bg-[#0c1826] p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            {user?.picture ? (
              <div className="w-14 h-14 rounded-2xl relative overflow-hidden border border-slate-700 shadow-md shrink-0">
                <Image src={user.picture} alt={user.name} fill unoptimized className="object-cover" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00a3da] to-blue-600 text-white font-black text-xl flex items-center justify-center shadow-md border border-[#00a3da]/30 shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-white">{user?.name || "Customer Account"}</h2>
                {user?.is_admin ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#f58220]/20 text-[#f58220] border border-[#f58220]/30 text-[9px] font-black uppercase">
                    ADMINISTRATOR
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[9px] font-black uppercase">
                    CUSTOMER
                  </span>
                )}
                {user?.is_active ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    ACTIVE
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[9px] font-black uppercase">
                    SUSPENDED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 font-mono">
                {user?.email} {user?.phone ? `• ${user.phone}` : ""} {user?.created_at ? `• Joined ${new Date(user.created_at).toLocaleDateString()}` : ""}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm transition-colors cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="bg-[#0c1826]/70 px-6 pt-3 border-b border-slate-800 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2.5 rounded-t-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === "overview"
                ? "border-[#00a3da] text-[#00a3da] bg-slate-900/60"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <span>👤 Overview &amp; Profile</span>
          </button>
          <button
            onClick={() => setActiveTab("subscriptions")}
            className={`px-4 py-2.5 rounded-t-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === "subscriptions"
                ? "border-[#00a3da] text-[#00a3da] bg-slate-900/60"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <span>💳 Subscriptions &amp; Xtream Line</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">
              {subscriptions.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("devices")}
            className={`px-4 py-2.5 rounded-t-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 border-b-2 ${
              activeTab === "devices"
                ? "border-[#00a3da] text-[#00a3da] bg-slate-900/60"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <span>📱 Devices &amp; Sessions</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">
              {activeDevices.length} / {allDevices.length}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 grow">
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-4 border-[#00a3da] border-t-transparent rounded-full animate-spin mx-auto shadow-lg" />
              <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-wider">
                Fetching complete user database records...
              </p>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW & PROFILE */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Account Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Account ID</span>
                      <span className="text-lg font-mono font-black text-white mt-1 block">#{user?.id}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Login Provider</span>
                      <span className="text-sm font-bold text-white mt-1 block capitalize">{user?.provider || "email"}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Active Plan</span>
                      <span className="text-sm font-bold text-[#00a3da] mt-1 block">{activeSub?.plan_name || "No Active Plan"}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Device Sessions</span>
                      <span className="text-sm font-bold text-emerald-400 mt-1 block">{activeDevices.length} Connected ({allDevices.length} Total)</span>
                    </div>
                  </div>

                  {/* Profile Info Details Box */}
                  <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Profile Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                      <div>
                        <span className="text-slate-400 block font-bold">Full Name:</span>
                        <span className="text-white font-black text-sm">{user?.name}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-bold">Email Address:</span>
                        <span className="text-slate-200 font-mono">{user?.email}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-bold">Phone Number:</span>
                        <span className="text-slate-200 font-mono">{user?.phone || "Not provided"}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-bold">Registration Date:</span>
                        <span className="text-slate-200 font-mono">
                          {user?.created_at ? new Date(user.created_at).toLocaleString() : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Administrative Actions */}
                  <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
                    <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Administrative Controls</h3>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {onAssignPlan && user && (
                        <button
                          onClick={() => {
                            onClose();
                            onAssignPlan(user);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                        >
                          ➕ Assign / Renew Plan
                        </button>
                      )}

                      {onSuspendUser && user && (
                        <button
                          onClick={() => {
                            onClose();
                            onSuspendUser(user);
                          }}
                          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider border cursor-pointer transition-all ${
                            user.is_active
                              ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border-amber-500/30"
                              : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30"
                          }`}
                        >
                          {user.is_active ? "⚠️ Suspend User" : "✅ Activate User"}
                        </button>
                      )}

                      {onToggleAdmin && user && (
                        <button
                          onClick={() => {
                            onClose();
                            onToggleAdmin(user);
                          }}
                          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider border cursor-pointer transition-all ${
                            user.is_admin
                              ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                              : "bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border-orange-500/30"
                          }`}
                        >
                          {user.is_admin ? "Demote to Customer" : "Make Administrator"}
                        </button>
                      )}

                      {onEditUser && user && (
                        <button
                          onClick={() => {
                            onClose();
                            onEditUser(user);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs uppercase tracking-wider border border-slate-700 cursor-pointer transition-all"
                        >
                          ✏️ Edit Profile
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SUBSCRIPTIONS & XTREAM LINE */}
              {activeTab === "subscriptions" && (
                <div className="space-y-6">
                  {/* Active Xtream Credentials Card */}
                  {activeSub ? (
                    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 relative overflow-hidden">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
                        <div>
                          <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">ACTIVE IPTV LINE CREDENTIALS</span>
                          <h3 className="text-lg font-black text-white">{activeSub.plan_name}</h3>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-black uppercase tracking-wider w-fit">
                          ● Active Subscription
                        </span>
                      </div>

                      {/* Xtream Credentials Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Xtream Username</span>
                            <span className="text-xs font-mono font-black text-emerald-400">{activeSub.xtream_username || "N/A"}</span>
                          </div>
                          {activeSub.xtream_username && (
                            <button
                              onClick={() => handleCopy(activeSub.xtream_username || "", "username")}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              {copiedField === "username" ? "Copied!" : "Copy"}
                            </button>
                          )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Xtream Password</span>
                            <span className="text-xs font-mono font-black text-emerald-400">
                              {showPassword ? activeSub.xtream_password || "••••••" : "••••••••"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setShowPassword(!showPassword)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                            {activeSub.xtream_password && (
                              <button
                                onClick={() => handleCopy(activeSub.xtream_password || "", "password")}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-colors"
                              >
                                {copiedField === "password" ? "Copied!" : "Copy"}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between sm:col-span-2">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Server Base URL</span>
                            <span className="text-xs font-mono text-slate-300">{activeSub.server_url || "https://apimedia.proyazan.com"}</span>
                          </div>
                          <button
                            onClick={() => handleCopy(activeSub.server_url || "https://apimedia.proyazan.com", "server")}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer transition-colors"
                          >
                            {copiedField === "server" ? "Copied!" : "Copy Server"}
                          </button>
                        </div>
                      </div>

                      {/* Device Limit & Expiration Box */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs font-medium">
                        <div>
                          <span className="text-slate-400 block font-bold">Allowed Devices:</span>
                          <span className="text-white font-mono font-extrabold">{activeSub.max_connections || activeSub.devices_count || 1} Device(s)</span>
                        </div>

                        <div>
                          <span className="text-slate-400 block font-bold">Validity Period:</span>
                          <span className="text-slate-300 font-mono text-[11px]">
                            {activeSub.started_at ? new Date(activeSub.started_at).toLocaleDateString() : "—"} → {activeSub.expires_at ? new Date(activeSub.expires_at).toLocaleDateString() : "—"}
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-400 block font-bold">Plan Price:</span>
                          <span className="text-emerald-400 font-mono font-extrabold">${(activeSub.price || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 space-y-2">
                      <div className="text-3xl">💳</div>
                      <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">No active subscription plan found.</div>
                    </div>
                  )}

                  {/* Full Subscription History Table */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Subscription History Logs</h3>
                    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                            <th className="py-3 px-4">Plan Name</th>
                            <th className="py-3 px-4">Xtream User</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4">Validity</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                          {subscriptions.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-800/50 transition-colors">
                              <td className="py-3.5 px-4 font-bold text-white">{s.plan_name}</td>
                              <td className="py-3.5 px-4 font-mono text-emerald-400">{s.xtream_username || "—"}</td>
                              <td className="py-3.5 px-4 font-mono text-white">${s.price.toFixed(2)}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                                {s.started_at ? new Date(s.started_at).toLocaleDateString() : "—"} → {s.expires_at ? new Date(s.expires_at).toLocaleDateString() : "—"}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                                    s.is_active
                                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                      : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                  }`}
                                >
                                  {s.is_active ? "ACTIVE" : "EXPIRED"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: CONNECTED STREAMING DEVICES */}
              {activeTab === "devices" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                      Registered Device Sessions ({activeDevices.length} Connected / {allDevices.length} Total)
                    </h3>
                  </div>

                  {allDevices.length === 0 ? (
                    <div className="py-16 text-center bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 space-y-2">
                      <div className="text-3xl">📱</div>
                      <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                        No streaming device sessions registered for this account.
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                            <th className="py-3 px-4">Device Name</th>
                            <th className="py-3 px-4">Type</th>
                            <th className="py-3 px-4">IP Address</th>
                            <th className="py-3 px-4">Last Activity</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                          {allDevices.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-800/50 transition-colors">
                              <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                                <span>📱</span> {d.device_name}
                              </td>
                              <td className="py-3.5 px-4 font-extrabold text-[#00a3da]">{d.device_type}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-300">{d.ip_address || "—"}</td>
                              <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                                {d.last_ping_at ? new Date(d.last_ping_at).toLocaleString() : "Recently"}
                              </td>
                              <td className="py-3.5 px-4">
                                {d.is_active ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    CONNECTED
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-[9px] font-extrabold uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                                    DISCONNECTED
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  onClick={() => handleToggleDeviceStatus(d.id)}
                                  disabled={disconnectingId === d.id}
                                  className={`px-3 py-1 rounded-xl font-extrabold text-[10px] uppercase tracking-wider cursor-pointer transition-all border disabled:opacity-50 ${
                                    d.is_active
                                      ? "bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border-rose-500/30"
                                      : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30"
                                  }`}
                                >
                                  {disconnectingId === d.id
                                    ? "Processing..."
                                    : d.is_active
                                    ? "Disconnect"
                                    : "Connect"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
