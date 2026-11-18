"use client";

import { useState, useEffect } from "react";
import { AdminPlan } from "@/utils/adminApi";

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    name: string;
    price: number;
    devices_count: number;
    duration_months: number;
    description: string;
    is_popular: boolean;
    trial_days: number;
    features: string[];
  }) => Promise<void>;
  planToEdit?: AdminPlan | null;
}

export default function PlanModal({
  isOpen,
  onClose,
  onSave,
  planToEdit,
}: PlanModalProps) {
  const isEditing = Boolean(planToEdit);

  const [name, setName] = useState("");
  const [price, setPrice] = useState<number>(39.99);
  const [devicesCount, setDevicesCount] = useState<number>(1);
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [description, setDescription] = useState("");
  const [isPopular, setIsPopular] = useState(false);
  const [trialDays, setTrialDays] = useState<number>(0);
  const [featuresText, setFeaturesText] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (planToEdit) {
      setName(planToEdit.name || "");
      setPrice(planToEdit.price || 39.99);
      setDevicesCount(planToEdit.devices_count || 1);
      setDurationMonths(planToEdit.duration_months || 1);
      setDescription(planToEdit.description || "");
      setIsPopular(planToEdit.is_popular || false);
      setTrialDays(planToEdit.trial_days || 0);
      setFeaturesText(planToEdit.features ? planToEdit.features.join("\n") : "");
    } else {
      setName("");
      setPrice(39.99);
      setDevicesCount(1);
      setDurationMonths(1);
      setDescription("");
      setIsPopular(false);
      setTrialDays(0);
      setFeaturesText("Simultaneous Device Streaming\n1080p Full HD Resolution\n24/7 Customer Support");
    }
    setErrorMsg(null);
  }, [planToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !description.trim()) {
      setErrorMsg("Plan Name and Description are required.");
      return;
    }

    if (price <= 0) {
      setErrorMsg("Price must be greater than zero.");
      return;
    }

    const featuresList = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    setIsSubmitting(true);
    try {
      await onSave({
        name,
        price,
        devices_count: devicesCount,
        duration_months: durationMonths,
        description,
        is_popular: isPopular,
        trial_days: trialDays,
        features: featuresList,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save package plan.");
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
              {isEditing ? "EDIT PACKAGE PLAN" : "CREATE NEW PACKAGE PLAN"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit ${planToEdit?.name}` : "Add Streaming Package"}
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Plan Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Package Plan Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Pro Pack"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-semibold outline-none"
            />
          </div>

          {/* Price & Devices Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Monthly Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.99"
                required
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-semibold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Device Limit (Simultaneous) <span className="text-red-500">*</span>
              </label>
              <select
                value={devicesCount}
                onChange={(e) => setDevicesCount(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
              >
                <option value={1}>1 DEVICE</option>
                <option value={2}>2 DEVICES</option>
                <option value={3}>3 DEVICES</option>
                <option value={4}>4 DEVICES</option>
                <option value={5}>5 DEVICES</option>
                <option value={8}>8 DEVICES</option>
              </select>
            </div>
          </div>

          {/* Popular Tag & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Duration
              </label>
              <select
                value={durationMonths}
                onChange={(e) => setDurationMonths(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
              >
                <option value={1}>1 Month (Monthly)</option>
                <option value={3}>3 Months (Quarterly)</option>
                <option value={6}>6 Months (Semi-Annual)</option>
                <option value={12}>12 Months (Annual)</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
                />
                <span>Tag as &quot;POPULAR&quot; Plan</span>
              </label>
            </div>
          </div>

          {/* Free Trial Days */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Free Trial Days (Optional)
            </label>
            <input
              type="number"
              min="0"
              max="365"
              placeholder="e.g. 7 for 7 days free trial (0 for none)"
              value={trialDays}
              onChange={(e) => setTrialDays(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-semibold outline-none"
            />
            <span className="text-[10px] text-slate-400 mt-1 block">Set 0 if no free trial is offered for this plan.</span>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="Short description highlighting plan benefits..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
          </div>

          {/* Features List */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Features Bullet List (1 item per line)
            </label>
            <textarea
              rows={4}
              placeholder="e.g.&#10;4K Ultra HD Quality&#10;10,000+ Channels&#10;Multi-room Support"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono outline-none"
            />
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Plan" : "Create Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
