"use client";

import { useState, useEffect } from "react";
import { AdminReseller, CreateResellerParams, UpdateResellerParams } from "@/utils/adminApi";

interface ResellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: CreateResellerParams) => Promise<void>;
  resellerToEdit?: AdminReseller | null;
}

const RESELLER_TIERS = [
  { label: "Master Reseller (20% Commission)", value: "Master Reseller" },
  { label: "Gold Reseller (15% Commission)", value: "Gold Reseller" },
  { label: "Silver Reseller (10% Commission)", value: "Silver Reseller" },
];

export default function ResellerModal({
  isOpen,
  onClose,
  onSave,
  resellerToEdit,
}: ResellerModalProps) {
  const isEditing = Boolean(resellerToEdit);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [creditsBalance, setCreditsBalance] = useState<number>(500);
  const [tier, setTier] = useState("Gold Reseller");
  const [commissionRate, setCommissionRate] = useState<number>(15.0);
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (resellerToEdit) {
      setName(resellerToEdit.name || "");
      setEmail(resellerToEdit.email || "");
      setPhone(resellerToEdit.phone || "");
      setCreditsBalance(resellerToEdit.credits_balance ?? 0);
      setTier(resellerToEdit.tier || "Gold Reseller");
      setCommissionRate(resellerToEdit.commission_rate ?? 15.0);
      setIsActive(resellerToEdit.is_active ?? true);
    } else {
      setName("");
      setEmail("");
      setPhone("");
      setCreditsBalance(500);
      setTier("Gold Reseller");
      setCommissionRate(15.0);
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [resellerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Reseller Company / Name is required.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Valid email address is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        credits_balance: Number(creditsBalance) || 0,
        tier: tier,
        commission_rate: Number(commissionRate) || 0,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to save reseller account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-lg w-full overflow-hidden text-slate-100 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block mb-0.5">
              {isEditing ? "EDIT RESELLER PARTNER" : "NEW RESELLER PARTNER"}
            </span>
            <h2 className="text-xl font-black text-white">
              {isEditing ? `Edit Reseller #${resellerToEdit?.id}` : "Register New Reseller Partner"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400">
              {errorMsg}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Reseller Partner Name / Company <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Proyazan Global Media Reseller"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Contact Email <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="reseller@proyazan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+8801700998877"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
            </div>
          </div>

          {/* Tier & Commission */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Reseller Tier
              </label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              >
                {RESELLER_TIERS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Commission Rate (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={100}
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              />
            </div>
          </div>

          {/* Initial Credits Balance */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Initial Credits Wallet Balance ($)
            </label>
            <input
              type="number"
              step="10"
              min={0}
              value={creditsBalance}
              onChange={(e) => setCreditsBalance(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-emerald-400 font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
            />
          </div>

          {/* Active Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-[#00a3da] focus:ring-[#00a3da] border-slate-700 bg-slate-900"
              />
              <span>Account Active &amp; Verified</span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Update Partner" : "Register Partner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
