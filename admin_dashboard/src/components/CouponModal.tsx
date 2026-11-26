"use client";

import { useState, useEffect } from "react";
import { AdminCoupon } from "@/utils/adminApi";

interface CouponModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    code: string;
    discount_type: "percent" | "fixed";
    discount_amount: number;
    label: string;
    is_active: boolean;
    expires_at?: string;
  }) => Promise<void>;
  couponToEdit?: AdminCoupon | null;
}

export default function CouponModal({
  isOpen,
  onClose,
  onSave,
  couponToEdit,
}: CouponModalProps) {
  const isEditing = Boolean(couponToEdit);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountAmount, setDiscountAmount] = useState<number>(20);
  const [label, setLabel] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [expiresAt, setExpiresAt] = useState("2026-12-31");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (couponToEdit) {
      setCode(couponToEdit.code || "");
      setDiscountType(couponToEdit.discount_type || "percent");
      setDiscountAmount(couponToEdit.discount_amount || 20);
      setLabel(couponToEdit.label || "");
      setIsActive(couponToEdit.is_active ?? true);
      setExpiresAt(
        couponToEdit.expires_at
          ? couponToEdit.expires_at.split("T")[0]
          : "2026-12-31"
      );
    } else {
      setCode("");
      setDiscountType("percent");
      setDiscountAmount(20);
      setLabel("20% OFF Site-Wide Discount");
      setIsActive(true);
      setExpiresAt("2026-12-31");
    }
    setErrorMsg(null);
  }, [couponToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMsg("Coupon Code is required.");
      return;
    }

    if (discountAmount <= 0) {
      setErrorMsg("Discount Amount must be greater than zero.");
      return;
    }

    if (discountType === "percent" && discountAmount > 100) {
      setErrorMsg("Percentage discount cannot exceed 100%.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        code: cleanCode,
        discount_type: discountType,
        discount_amount: discountAmount,
        label: label.trim() || `${discountAmount}${discountType === "percent" ? "%" : "$"} OFF`,
        is_active: isActive,
        expires_at: `${expiresAt}T23:59:59Z`,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save coupon code.");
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
            <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
              {isEditing ? "EDIT PROMO COUPON" : "CREATE NEW PROMO COUPON"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit Coupon "${couponToEdit?.code}"` : "Add Discount Coupon"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Code Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Coupon Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. MULTICABLE20, SUMMER30"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono font-black uppercase outline-none"
            />
          </div>

          {/* Type & Amount Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Discount Type <span className="text-red-500">*</span>
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
              >
                <option value="percent">Percentage (% OFF)</option>
                <option value="fixed">Fixed Amount ($ OFF)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Discount Value ({discountType === "percent" ? "%" : "$"}) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                required
                value={discountAmount}
                onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-black outline-none"
              />
            </div>
          </div>

          {/* Label / Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Promo Label / Display Tagline
            </label>
            <input
              type="text"
              placeholder="e.g. 20% OFF Site-Wide Special Discount"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
          </div>

          {/* Expiration Date & Active Status Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Expiration Date
              </label>
              <input
                type="date"
                required
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
                />
                <span>Active &amp; Redeemable</span>
              </label>
            </div>
          </div>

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
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Update Coupon" : "Create Coupon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
