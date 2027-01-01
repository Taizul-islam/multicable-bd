"use client";

import { useState, useEffect } from "react";
import { AdminUser, AdminPlan } from "@/utils/adminApi";

interface AssignPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: AdminUser[];
  plans?: AdminPlan[];
  preselectedUserId?: number;
  onAssign: (params: {
    user_id: number;
    plan_id: number;
    duration_months: number;
    auto_renew: boolean;
  }) => Promise<void>;
}

export default function AssignPlanModal({
  isOpen,
  onClose,
  users,
  plans = [],
  preselectedUserId,
  onAssign,
}: AssignPlanModalProps) {
  const [selectedUserId, setSelectedUserId] = useState<number>(preselectedUserId || users[0]?.id || 1);
  const [selectedPlanId, setSelectedPlanId] = useState<number>(plans[0]?.id || 1);
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [autoRenew] = useState<boolean>(false);

  // Searchable Dropdown State
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (preselectedUserId) {
        setSelectedUserId(preselectedUserId);
      } else if (users.length > 0) {
        setSelectedUserId(users[0].id);
      }
      if (plans.length > 0) {
        setSelectedPlanId(plans[0].id);
      }
      setErrorMsg(null);
    }
  }, [isOpen, users, plans]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("#user-searchable-dropdown")) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isOpen) return null;

  // Filter users by search query
  const filteredUsers = users.filter((u) => {
    const query = userSearchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      String(u.id).includes(query) ||
      (u.phone && u.phone.includes(query))
    );
  });

  const selectedUser = users.find((u) => u.id === Number(selectedUserId));
  const selectedPlan = plans.find((p) => p.id === Number(selectedPlanId));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedUserId || !selectedPlanId) {
      setErrorMsg("Please select both a User and a Package Plan.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onAssign({
        user_id: Number(selectedUserId),
        plan_id: Number(selectedPlanId),
        duration_months: Number(durationMonths),
        auto_renew: autoRenew,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to assign subscription plan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-lg w-full overflow-hidden text-slate-800 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] text-white p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest block mb-0.5">
              CUSTOMER SUBSCRIBER MANAGEMENT
            </span>
            <h2 className="text-xl font-black">Assign / Renew User Plan</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Searchable Select User Dropdown */}
          <div id="user-searchable-dropdown" className="relative space-y-1">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Customer Account <span className="text-red-500">*</span>
            </label>

            {/* Selected User Trigger Box */}
            <div
              onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus-within:ring-2 focus-within:ring-[#f58220] flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors"
            >
              {selectedUser ? (
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="w-6 h-6 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center font-extrabold text-xs shrink-0">
                    {selectedUser.name ? selectedUser.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div className="truncate text-xs font-bold text-slate-800">
                    {selectedUser.name} <span className="text-slate-400 font-normal">({selectedUser.email})</span>
                  </div>
                </div>
              ) : (
                <span className="text-xs font-medium text-slate-400">Search customer by name or email...</span>
              )}
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${isUserDropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Dropdown Search Panel */}
            {isUserDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-2 animate-fade-in">
                {/* Search input inside panel */}
                <div className="relative">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Type name, email, or user ID..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#f58220]"
                  />
                  <svg
                    className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                {/* Filtered User List */}
                <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {filteredUsers.length === 0 ? (
                    <div className="py-4 text-center text-xs text-slate-400 font-medium">
                      No matching customer accounts found.
                    </div>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSelected = u.id === Number(selectedUserId);
                      return (
                        <div
                          key={u.id}
                          onClick={() => {
                            setSelectedUserId(u.id);
                            setIsUserDropdownOpen(false);
                            setUserSearchQuery("");
                          }}
                          className={`p-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer text-xs ${
                            isSelected
                              ? "bg-orange-50 text-[#f58220] font-extrabold"
                              : "hover:bg-slate-50 text-slate-800 font-medium"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="w-6 h-6 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center font-bold text-[10px] shrink-0">
                              {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                            </div>
                            <div className="truncate">
                              <div className="font-extrabold">{u.name}</div>
                              <div className="text-[10px] text-slate-400 font-normal">{u.email}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">#{u.id}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Select Package Plan */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Subscription Plan <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ${p.price}/mo ({p.devices_count} Device{p.devices_count > 1 ? "s" : ""})
                </option>
              ))}
            </select>
          </div>

          {/* Duration & Auto-Renew */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Duration (Months)
              </label>
              <select
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
              >
                <option value={1}>1 Month</option>
                <option value={3}>3 Months</option>
                <option value={6}>6 Months</option>
                <option value={12}>12 Months (1 Year)</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-not-allowed text-xs font-bold text-slate-400 select-none">
                <input
                  type="checkbox"
                  disabled
                  checked={false}
                  onChange={() => {}}
                  className="w-4 h-4 rounded text-slate-400 border-slate-300 bg-slate-100 cursor-not-allowed"
                />
                <div className="flex flex-col">
                  <span className="text-slate-500">Enable Auto-Renewal</span>
                  <span className="text-[9px] font-normal text-slate-400">(Disabled for manual admin assignments)</span>
                </div>
              </label>
            </div>
          </div>

          {/* Plan Summary Box */}
          {selectedPlan && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-extrabold text-slate-900 flex justify-between">
                <span>{selectedPlan.name}</span>
                <span className="text-[#f58220]">${(selectedPlan.price * durationMonths).toFixed(2)}</span>
              </div>
              <div className="text-slate-500 text-[11px]">
                {selectedPlan.devices_count} Device simultaneous streaming allowance. Valid for {durationMonths} month(s).
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-70"
            >
              {isSubmitting ? "Assigning..." : "Assign Subscription"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
