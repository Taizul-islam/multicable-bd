"use client";

import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import PlanModal from "@/components/PlanModal";
import AssignPlanModal from "@/components/AssignPlanModal";
import UserDetailsModal from "@/components/UserDetailsModal";
import UserModal from "@/components/UserModal";
import SuspendUserModal from "@/components/SuspendUserModal";
import { siteConfig } from "@/config/siteConfig";
import {
  fetchAdminPlans,
  fetchAdminSubscriptions,
  fetchPendingSubscriptions,
  approveSubscription,
  rejectSubscription,
  assignUserSubscription,
  fetchAdminUsers,
  updateAdminUser,
  updateAdminUserStatus,
  AdminPlan,
  UserSubscription,
  AdminUser,
} from "@/utils/adminApi";

export default function SubscriptionsManagementPage() {
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [pendingSubscriptions, setPendingSubscriptions] = useState<UserSubscription[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeSubTab, setActiveSubTab] = useState<"plans" | "active" | "pending">("active");
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<AdminPlan | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [viewingUserId, setViewingUserId] = useState<number | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [suspendingUser, setSuspendingUser] = useState<AdminUser | null>(null);
  const [assigningUser, setAssigningUser] = useState<AdminUser | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "expired">("all");

  const uniquePlanNames = Array.from(
    new Set([
      ...plans.map((p) => p.name),
      ...subscriptions.map((s) => s.plan_name),
    ].filter(Boolean))
  );

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      sub.user_name.toLowerCase().includes(q) ||
      sub.user_email.toLowerCase().includes(q) ||
      (sub.xtream_username && sub.xtream_username.toLowerCase().includes(q));

    const matchesPlan =
      planFilter === "all" ||
      sub.plan_name.toLowerCase() === planFilter.toLowerCase();

    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? sub.is_active
        : !sub.is_active;

    return matchesSearch && matchesPlan && matchesStatus;
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedPlans, fetchedSubs, fetchedPending, fetchedUsers] = await Promise.all([
        fetchAdminPlans(),
        fetchAdminSubscriptions(),
        fetchPendingSubscriptions(),
        fetchAdminUsers(),
      ]);
      if (Array.isArray(fetchedPlans)) setPlans(fetchedPlans);
      if (Array.isArray(fetchedSubs)) setSubscriptions(fetchedSubs);
      if (Array.isArray(fetchedPending)) setPendingSubscriptions(fetchedPending);
      if (Array.isArray(fetchedUsers)) setUsers(fetchedUsers);
    } catch {}
    setLoading(false);
  };

  const handleOpenAddPlan = () => {
    setEditingPlan(null);
    setIsPlanModalOpen(true);
  };

  const handleOpenEditPlan = (plan: AdminPlan) => {
    setEditingPlan(plan);
    setIsPlanModalOpen(true);
  };

  const handleSavePlan = async (formData: {
    name: string;
    price: number;
    devices_count: number;
    duration_months: number;
    description: string;
    is_popular: boolean;
    trial_days: number;
    features: string[];
  }) => {
    const API_BASE_URL = siteConfig.apiUrl;
    const url = editingPlan ? `${API_BASE_URL}/admin/plans/${editingPlan.id}` : `${API_BASE_URL}/admin/plans`;
    const method = editingPlan ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (res.ok) {
      setStatusMessage(editingPlan ? "Plan updated successfully!" : "New package plan created!");
      loadData();
    } else {
      throw new Error("Failed to save plan.");
    }
  };

  const handleDeletePlan = async (planId: number) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    try {
      const API_BASE_URL = siteConfig.apiUrl;
      await fetch(`${API_BASE_URL}/admin/plans/${planId}`, { method: "DELETE" });
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      setStatusMessage("Plan deleted successfully.");
    } catch {
      alert("Failed to delete plan.");
    }
  };

  const handleApproveSub = async (subId: number) => {
    const res = await approveSubscription(subId);
    if (res.success && res.subscription) {
      setPendingSubscriptions((prev) => prev.filter((s) => s.id !== subId));
      setSubscriptions((prev) => [res.subscription!, ...prev]);
      setStatusMessage(`Subscription #${subId} approved successfully!`);
    } else {
      alert(res.message || "Failed to approve subscription.");
    }
  };

  const handleRejectSub = async (subId: number) => {
    if (!confirm("Are you sure you want to reject this subscription?")) return;
    const res = await rejectSubscription(subId);
    if (res.success) {
      setPendingSubscriptions((prev) => prev.filter((s) => s.id !== subId));
      setStatusMessage(`Subscription #${subId} rejected.`);
    } else {
      alert(res.message || "Failed to reject subscription.");
    }
  };

  const handleAssignPlanSave = async (params: { user_id: number; plan_id: number; duration_months: number; auto_renew: boolean }) => {
    const res = await assignUserSubscription(params);
    if (res.success && res.subscription) {
      setSubscriptions((prev) => [res.subscription!, ...prev]);
      setStatusMessage(`Plan successfully assigned to user!`);
      setIsAssignModalOpen(false);
      loadData();
    } else {
      throw new Error(res.message || "Failed to assign plan.");
    }
  };

  const handleOpenEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (formData: any) => {
    if (editingUser) {
      const res = await updateAdminUser(editingUser.id, formData);
      if (res.success && res.user) {
        setStatusMessage(`User account updated successfully.`);
        loadData();
      } else {
        throw new Error(res.message || "Failed to update user");
      }
    }
  };

  const handleOpenSuspendUser = (user: AdminUser) => {
    setSuspendingUser(user);
  };

  const handleSuspendConfirmed = async () => {
    if (!suspendingUser) return;
    const newStatus = !suspendingUser.is_active;
    const res = await updateAdminUserStatus(suspendingUser.id, { is_active: newStatus });
    if (res.success && res.user) {
      setStatusMessage(`User ${res.user.email} set to ${res.user.is_active ? "Active" : "Suspended"}`);
      setSuspendingUser(null);
      loadData();
    } else {
      alert(res.message || "Failed to update user status.");
    }
  };

  const handleToggleUserAdmin = async (user: AdminUser) => {
    const newAdmin = !user.is_admin;
    const res = await updateAdminUserStatus(user.id, { is_admin: newAdmin });
    if (res.success && res.user) {
      setStatusMessage(`User ${res.user.email} ${res.user.is_admin ? "granted Admin rights" : "demoted to Customer"}`);
      loadData();
    } else {
      alert(res.message || "Failed to update user role.");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in pb-12">
        {/* Sticky Top Section */}
        <div className="sticky top-0 z-20 bg-[#0c1826]/95 backdrop-blur-md pt-2 pb-5 space-y-4 border-b border-slate-800/80 px-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>💳</span> Package & Subscriptions Management
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Configure streaming package plans, device allowances, pricing, and assign subscriptions to users.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsAssignModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-slate-700 shadow-sm"
              >
                + Assign Plan
              </button>
              <button
                onClick={handleOpenAddPlan}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                + Add Package Plan
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400">
              {statusMessage}
            </div>
          )}

          {/* Sub Tabs */}
          <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 w-fit">
            <button
              onClick={() => setActiveSubTab("active")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeSubTab === "active" ? "bg-[#00a3da] text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              Active Subs ({subscriptions.length})
            </button>
            <button
              onClick={() => setActiveSubTab("pending")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                activeSubTab === "pending" ? "bg-[#00a3da] text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              Pending Approvals
              {pendingSubscriptions.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black">
                  {pendingSubscriptions.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveSubTab("plans")}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeSubTab === "plans" ? "bg-[#00a3da] text-white shadow-md" : "text-slate-400 hover:text-white"
              }`}
            >
              Package Plans ({plans.length})
            </button>
          </div>

          {/* Filters Bar */}
          {activeSubTab === "active" && (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 p-3 rounded-2xl border border-slate-800">
              <div className="relative flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search subscriber, email, xtream user..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Filter by Plan */}
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                >
                  <option value="all">ALL PLANS</option>
                  {uniquePlanNames.map((pName) => (
                    <option key={pName} value={pName}>
                      {pName}
                    </option>
                  ))}
                </select>

                {/* Filter by Status */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                >
                  <option value="all">ALL STATUSES</option>
                  <option value="active">ACTIVE ONLY</option>
                  <option value="expired">EXPIRED ONLY</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="px-2">
          {loading ? (
            <div className="py-24 text-center">
              <div className="w-10 h-10 border-4 border-[#00a3da] border-t-transparent rounded-full animate-spin mx-auto shadow-lg" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* PLANS TAB */}
              {activeSubTab === "plans" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {plans.map((plan) => (
                    <div key={plan.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4 shadow-xl flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#00a3da] uppercase tracking-wider">
                            {plan.duration_months} Month{plan.duration_months > 1 ? "s" : ""}
                          </span>
                          {plan.is_popular && (
                            <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[9px] font-black uppercase">
                              POPULAR
                            </span>
                          )}
                        </div>
                        <h4 className="text-lg font-black text-white">{plan.name}</h4>
                        <div className="text-2xl font-black text-white">
                          ${plan.price.toFixed(2)}
                        </div>
                        <p className="text-xs text-slate-400">{plan.description}</p>
                        <div className="pt-2 text-xs font-mono text-slate-300">
                          📱 Devices: <span className="font-bold text-white">{plan.devices_count}</span>
                        </div>
                        {(plan.trial_days || 0) > 0 && (
                          <div className="text-xs font-mono text-emerald-400 flex items-center gap-1.5 pt-1">
                            <span>🎁</span> Free Trial: <span className="font-bold text-white">{plan.trial_days} Days</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-800">
                        <button
                          onClick={() => handleOpenEditPlan(plan)}
                          className="px-3.5 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-blue-500/30"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-rose-500/30"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* PENDING APPROVALS TAB */}
              {activeSubTab === "pending" && (
                <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-900/40">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                        <th className="py-3.5 px-5">Subscriber</th>
                        <th className="py-3.5 px-5">Plan</th>
                        <th className="py-3.5 px-5">Price</th>
                        <th className="py-3.5 px-5">Started / Expires</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                      {pendingSubscriptions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-slate-400 uppercase tracking-widest font-bold">
                            No pending subscription approvals.
                          </td>
                        </tr>
                      ) : (
                        pendingSubscriptions.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-800/60 transition-colors">
                            <td className="py-4 px-5">
                              <div className="font-black text-white">{sub.user_name}</div>
                              <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                            </td>
                            <td className="py-4 px-5 font-bold text-[#00a3da]">{sub.plan_name}</td>
                            <td className="py-4 px-5 font-mono text-white">${sub.price.toFixed(2)}</td>
                            <td className="py-4 px-5 font-mono text-slate-400 text-[11px]">
                              {new Date(sub.started_at).toLocaleDateString()} → {new Date(sub.expires_at).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-5 text-right space-x-2">
                              <button
                                onClick={() => handleApproveSub(sub.id)}
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-emerald-500/30"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleRejectSub(sub.id)}
                                className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-rose-500/30"
                              >
                                Reject
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ACTIVE SUBSCRIPTIONS TAB */}
              {activeSubTab === "active" && (
                <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-900/40">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                        <th className="py-3.5 px-5">Subscriber</th>
                        <th className="py-3.5 px-5">Plan</th>
                        <th className="py-3.5 px-5">Xtream User</th>
                        <th className="py-3.5 px-5">Validity</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                      {filteredSubscriptions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 uppercase tracking-widest font-bold">
                            No matching customer subscriptions found.
                          </td>
                        </tr>
                      ) : (
                        filteredSubscriptions.map((sub) => (
                          <tr key={sub.id} className="hover:bg-slate-800/60 transition-colors">
                            <td className="py-4 px-5">
                              <button
                                onClick={() => setViewingUserId(sub.user_id)}
                                className="text-left group cursor-pointer"
                              >
                                <div className="font-black text-white group-hover:text-[#00a3da] transition-colors flex items-center gap-1.5">
                                  <span>{sub.user_name}</span>
                                </div>
                                <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                              </button>
                            </td>
                            <td className="py-4 px-5 font-bold text-[#00a3da]">{sub.plan_name}</td>
                            <td className="py-4 px-5 font-mono text-slate-300">
                              {sub.xtream_username ? (
                                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-mono text-[11px]">
                                  {sub.xtream_username}
                                </span>
                              ) : "—"}
                            </td>
                            <td className="py-4 px-5 font-mono text-slate-400 text-[11px]">
                              {new Date(sub.started_at).toLocaleDateString()} → {new Date(sub.expires_at).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-5">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                {sub.is_active ? "ACTIVE" : "EXPIRED"}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                onClick={() => setViewingUserId(sub.user_id)}
                                className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-purple-500/30 shadow-xs flex items-center gap-1 ml-auto"
                              >
                                <span>👁️</span> Details
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Plan Add/Edit Modal */}
      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onSave={handleSavePlan}
        planToEdit={editingPlan}
      />

      {/* Assign Plan Modal */}
      {/* Assign Plan Modal */}
      <AssignPlanModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        users={users}
        plans={plans}
        onAssign={handleAssignPlanSave}
      />

      {/* User Details Modal with Action Buttons */}
      <UserDetailsModal
        isOpen={Boolean(viewingUserId)}
        onClose={() => setViewingUserId(null)}
        userId={viewingUserId}
        onAssignPlan={(u) => setAssigningUser(u)}
        onEditUser={(u) => handleOpenEditUser(u)}
        onSuspendUser={(u) => handleOpenSuspendUser(u)}
        onToggleAdmin={(u) => handleToggleUserAdmin(u)}
      />

      {/* User Edit Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSave={handleSaveUser}
        userToEdit={editingUser}
      />

      {/* Suspend User Modal */}
      {suspendingUser && (
        <SuspendUserModal
          isOpen={Boolean(suspendingUser)}
          onClose={() => setSuspendingUser(null)}
          onConfirm={handleSuspendConfirmed}
          userToSuspend={suspendingUser}
        />
      )}

      {/* Assign Plan Modal for User Details Modal Trigger */}
      {assigningUser && (
        <AssignPlanModal
          isOpen={Boolean(assigningUser)}
          onClose={() => setAssigningUser(null)}
          users={users}
          plans={plans}
          preselectedUserId={assigningUser.id}
          onAssign={async (params) => {
            await handleAssignPlanSave(params);
            setAssigningUser(null);
          }}
        />
      )}
    </AdminLayout>
  );
}
