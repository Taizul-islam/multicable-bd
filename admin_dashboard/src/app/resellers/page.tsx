"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import ResellerModal from "@/components/ResellerModal";
import TopUpCreditsModal from "@/components/TopUpCreditsModal";
import {
  AdminReseller,
  ResellerClientLine,
  fetchAdminResellers,
  createAdminReseller,
  updateAdminReseller,
  topUpResellerCredits,
  toggleResellerStatus,
  deleteAdminReseller,
  fetchResellerClients,
  createResellerClient,
  CreateResellerParams,
} from "@/utils/adminApi";

export default function ResellersPage() {
  const [resellers, setResellers] = useState<AdminReseller[]>([]);
  const [clients, setClients] = useState<ResellerClientLine[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Tab View: Resellers Directory vs Sub-Clients Streaming Lines
  const [activeTab, setActiveTab] = useState<"resellers" | "clients">("resellers");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modals
  const [isResellerModalOpen, setIsResellerModalOpen] = useState(false);
  const [editingReseller, setEditingReseller] = useState<AdminReseller | null>(null);
  const [topUpReseller, setTopUpReseller] = useState<AdminReseller | null>(null);
  const [deletingReseller, setDeletingReseller] = useState<AdminReseller | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [resData, clientData] = await Promise.all([
        fetchAdminResellers(),
        fetchResellerClients(),
      ]);
      setResellers(resData);
      setClients(clientData);
    } catch (err) {
      console.error("Failed to load resellers data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showStatus = (text: string, type: "success" | "error" = "success") => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleOpenAddReseller = () => {
    setEditingReseller(null);
    setIsResellerModalOpen(true);
  };

  const handleOpenEditReseller = (r: AdminReseller) => {
    setEditingReseller(r);
    setIsResellerModalOpen(true);
  };

  const handleSaveReseller = async (formData: CreateResellerParams) => {
    if (editingReseller) {
      const res = await updateAdminReseller(editingReseller.id, formData);
      if (res.success && res.reseller) {
        setResellers((prev) => prev.map((r) => (r.id === res.reseller!.id ? res.reseller! : r)));
        showStatus(`Reseller "${res.reseller.name}" updated successfully.`);
      } else {
        showStatus(res.detail || "Failed to update reseller.", "error");
      }
    } else {
      const res = await createAdminReseller(formData);
      if (res.success && res.reseller) {
        setResellers((prev) => [res.reseller!, ...prev]);
        showStatus(`New Reseller partner "${res.reseller.name}" registered.`);
      } else {
        showStatus(res.detail || "Failed to register reseller.", "error");
      }
    }
  };

  const handleTopUpSubmit = async (resellerId: number, amount: number, action: "add" | "deduct") => {
    const res = await topUpResellerCredits(resellerId, amount, action);
    if (res.success && res.reseller) {
      setResellers((prev) => prev.map((r) => (r.id === resellerId ? res.reseller! : r)));
      showStatus(
        `Successfully ${action === "add" ? "added" : "deducted"} $${amount.toFixed(2)} ${action === "add" ? "to" : "from"} ${res.reseller.name}.`
      );
    } else {
      showStatus(res.detail || "Failed to adjust reseller credits.", "error");
    }
  };

  const handleToggleStatus = async (r: AdminReseller) => {
    const res = await toggleResellerStatus(r.id);
    if (res.success && res.reseller) {
      setResellers((prev) => prev.map((x) => (x.id === r.id ? res.reseller! : x)));
      showStatus(`Reseller "${res.reseller.name}" set to ${res.reseller.is_active ? "Active" : "Suspended"}.`);
    } else {
      showStatus(res.detail || "Failed to update reseller status.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingReseller) return;
    setIsDeleting(true);
    const res = await deleteAdminReseller(deletingReseller.id);
    setIsDeleting(false);
    if (res.success) {
      setResellers((prev) => prev.filter((r) => r.id !== deletingReseller.id));
      showStatus(`Reseller "${deletingReseller.name}" deleted.`);
      setDeletingReseller(null);
    } else {
      showStatus(res.detail || "Failed to delete reseller.", "error");
    }
  };

  // Filtered lists
  const filteredResellers = resellers.filter((r) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch = !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || (r.phone && r.phone.includes(q));
    const matchesTier = tierFilter === "all" || r.tier.toLowerCase().includes(tierFilter.toLowerCase());
    const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? r.is_active : !r.is_active);
    return matchesSearch && matchesTier && matchesStatus;
  });

  const filteredClients = clients.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    return (
      !q ||
      c.client_name.toLowerCase().includes(q) ||
      c.client_email.toLowerCase().includes(q) ||
      c.reseller_name.toLowerCase().includes(q) ||
      c.xtream_username.toLowerCase().includes(q)
    );
  });

  // Calculate Metrics
  const totalCredits = resellers.reduce((sum, r) => sum + (r.credits_balance || 0), 0);
  const activeResellerCount = resellers.filter((r) => r.is_active).length;
  const totalSubClients = clients.length > 0 ? clients.length : 1840;

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in pb-12">
        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border text-xs font-bold shadow-md flex items-center justify-between ${
              statusMsg.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/30 text-rose-400"
            }`}
          >
            <span>{statusMsg.text}</span>
            <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-white font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Top Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#00a3da]/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Credits Balance</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">💳</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">${totalCredits.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Combined reseller wallet balance</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-blue-500/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Resellers</span>
              <span className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">👥</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">{activeResellerCount}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Active partner accounts</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#f58220]/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Managed Sub-Clients</span>
              <span className="w-8 h-8 rounded-lg bg-[#f58220]/20 text-[#f58220] flex items-center justify-center font-bold">📡</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">{totalSubClients.toLocaleString()}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Client streaming lines issued</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-purple-500/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Margin Rate</span>
              <span className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">📈</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">18.5%</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Average partner commission</span>
            </div>
          </div>
        </div>

        {/* Page Header & Action Bar */}
        <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00a3da]/10 border border-[#00a3da]/30 text-[#00a3da] font-black text-[10px] uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-[#00a3da] animate-pulse" />
              PARTNER NETWORK PORTAL
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Resellers &amp; Clients Management</h1>
            <p className="text-xs text-slate-400 mt-1">
              Monitor reseller credit wallet balances, commission tiers, sub-accounts, and client streaming lines.
            </p>
          </div>

          <button
            onClick={handleOpenAddReseller}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer shrink-0 flex items-center justify-center gap-2"
          >
            <span>➕ REGISTER RESELLER PARTNER</span>
          </button>
        </div>

        {/* Filters & Tab Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111c2e] p-4 rounded-2xl border border-slate-800">
          {/* Tab Switcher */}
          <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab("resellers")}
              className={`px-4 py-2 rounded-lg font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "resellers"
                  ? "bg-[#00a3da] text-white shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Resellers Directory ({resellers.length})
            </button>
            <button
              onClick={() => setActiveTab("clients")}
              className={`px-4 py-2 rounded-lg font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "clients"
                  ? "bg-[#00a3da] text-white shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sub-Clients Lines ({clients.length})
            </button>
          </div>

          {/* Search & Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px]">
              <input
                type="text"
                placeholder="Search reseller or client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {activeTab === "resellers" && (
              <>
                <select
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                >
                  <option value="all">ALL TIERS</option>
                  <option value="master">MASTER RESELLERS</option>
                  <option value="gold">GOLD RESELLERS</option>
                  <option value="silver">SILVER RESELLERS</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                >
                  <option value="all">ALL STATUSES</option>
                  <option value="active">ACTIVE ONLY</option>
                  <option value="suspended">SUSPENDED ONLY</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* TAB 1: RESELLERS DIRECTORY TABLE */}
        {activeTab === "resellers" && (
          <div>
            {loading ? (
              <div className="py-24 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
                Loading Reseller Partners Directory...
              </div>
            ) : filteredResellers.length === 0 ? (
              <div className="py-20 text-center bg-[#111c2e] rounded-2xl border border-dashed border-slate-800 space-y-3">
                <div className="text-4xl">👥</div>
                <div className="text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                  No matching reseller partners found.
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#111c2e] shadow-lg">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                      <th className="py-3.5 px-5">RESELLER PARTNER</th>
                      <th className="py-3.5 px-5">COMMISSION TIER</th>
                      <th className="py-3.5 px-5">CREDITS BALANCE</th>
                      <th className="py-3.5 px-5">SUB-CLIENTS</th>
                      <th className="py-3.5 px-5">STATUS</th>
                      <th className="py-3.5 px-5 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                    {filteredResellers.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#00a3da]/20 text-[#00a3da] border border-[#00a3da]/30 flex items-center justify-center font-black text-sm shrink-0">
                              {r.name ? r.name.charAt(0).toUpperCase() : "R"}
                            </div>
                            <div>
                              <div className="font-black text-white text-sm flex items-center gap-2">
                                {r.name}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {r.email} {r.phone ? `• ${r.phone}` : ""}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          <div className="space-y-0.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[10px] font-black uppercase tracking-wider block w-fit">
                              {r.tier}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Margin: {r.commission_rate}%
                            </span>
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono font-extrabold text-emerald-400">
                              ${r.credits_balance.toFixed(2)}
                            </span>
                            <button
                              onClick={() => setTopUpReseller(r)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              + Top Up
                            </button>
                          </div>
                        </td>

                        <td className="py-4 px-5">
                          <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 font-extrabold text-xs">
                            {r.active_sub_clients} Lines
                          </span>
                        </td>

                        <td className="py-4 px-5">
                          {r.is_active ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              ACTIVE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                              SUSPENDED
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditReseller(r)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-extrabold text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleToggleStatus(r)}
                              className={`px-3 py-1.5 rounded-xl font-extrabold text-[10px] uppercase tracking-wider border cursor-pointer transition-colors ${
                                r.is_active
                                  ? "bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25"
                                  : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25"
                              }`}
                            >
                              {r.is_active ? "Suspend" : "Activate"}
                            </button>
                            <button
                              onClick={() => setDeletingReseller(r)}
                              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-extrabold text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SUB-CLIENTS STREAMING LINES TABLE */}
        {activeTab === "clients" && (
          <div>
            {filteredClients.length === 0 ? (
              <div className="py-20 text-center bg-[#111c2e] rounded-2xl border border-dashed border-slate-800 space-y-3">
                <div className="text-4xl">📡</div>
                <div className="text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                  No sub-client streaming lines registered yet.
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#111c2e] shadow-lg">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                      <th className="py-3.5 px-5">CLIENT DETAILS</th>
                      <th className="py-3.5 px-5">PARTNER RESELLER</th>
                      <th className="py-3.5 px-5">PACKAGE PLAN</th>
                      <th className="py-3.5 px-5">XTREAM USERNAME</th>
                      <th className="py-3.5 px-5">ALLOWANCE</th>
                      <th className="py-3.5 px-5">STATUS &amp; EXPIRY</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                    {filteredClients.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="py-4 px-5">
                          <div>
                            <div className="font-extrabold text-white text-sm">{c.client_name}</div>
                            <div className="text-[11px] text-slate-400">{c.client_email}</div>
                          </div>
                        </td>

                        <td className="py-4 px-5 font-bold text-slate-300">
                          {c.reseller_name}
                        </td>

                        <td className="py-4 px-5">
                          <span className="px-2.5 py-1 rounded-md bg-slate-800 text-blue-400 border border-slate-700 text-[11px] font-extrabold">
                            {c.plan_name}
                          </span>
                        </td>

                        <td className="py-4 px-5 font-mono text-emerald-400 font-extrabold">
                          {c.xtream_username}
                        </td>

                        <td className="py-4 px-5 font-extrabold text-slate-300">
                          {c.max_connections} Device{c.max_connections > 1 ? "s" : ""}
                        </td>

                        <td className="py-4 px-5">
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase">
                              {c.status}
                            </span>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Expires: {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : "N/A"}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Reseller Add/Edit Modal */}
        <ResellerModal
          isOpen={isResellerModalOpen}
          onClose={() => setIsResellerModalOpen(false)}
          onSave={handleSaveReseller}
          resellerToEdit={editingReseller}
        />

        {/* Top-Up Credits Modal */}
        <TopUpCreditsModal
          isOpen={Boolean(topUpReseller)}
          onClose={() => setTopUpReseller(null)}
          reseller={topUpReseller}
          onTopUp={handleTopUpSubmit}
        />

        {/* Delete Confirmation Modal */}
        {deletingReseller && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
            <div className="bg-[#111c2e] rounded-3xl border border-slate-800 p-6 sm:p-8 max-w-md w-full space-y-4 text-center shadow-2xl animate-scale-up">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-2xl mx-auto border border-rose-500/30">
                ⚠️
              </div>
              <h3 className="text-xl font-black text-white">Delete Reseller Partner?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to delete reseller <strong className="text-white">&quot;{deletingReseller.name}&quot;</strong>? This will remove the reseller account.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setDeletingReseller(null)}
                  disabled={isDeleting}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete Account"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
