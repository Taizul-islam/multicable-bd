"use client";

import { useState, useEffect } from "react";
import { AdminReseller } from "@/utils/adminApi";

interface TopUpCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  reseller: AdminReseller | null;
  onTopUp: (resellerId: number, amount: number, action: "add" | "deduct") => Promise<void>;
}

export default function TopUpCreditsModal({
  isOpen,
  onClose,
  reseller,
  onTopUp,
}: TopUpCreditsModalProps) {
  const [amount, setAmount] = useState<number>(100);
  const [action, setAction] = useState<"add" | "deduct">("add");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setAmount(100);
    setAction("add");
    setErrorMsg(null);
  }, [isOpen, reseller]);

  if (!isOpen || !reseller) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (amount <= 0) {
      setErrorMsg("Please enter a valid credit amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onTopUp(reseller.id, Number(amount), action);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update reseller credit balance.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-md w-full overflow-hidden text-slate-100 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest block mb-0.5">
              RESELLER CREDITS WALLET
            </span>
            <h2 className="text-xl font-black text-white">Top-Up / Adjust Balance</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400">
              {errorMsg}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 block font-bold">Reseller Partner Account:</span>
            <div className="font-extrabold text-white text-sm">{reseller.name}</div>
            <div className="text-xs font-mono text-emerald-400">Current Balance: ${reseller.credits_balance.toFixed(2)}</div>
          </div>

          {/* Action Type: Add vs Deduct */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Transaction Action
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAction("add")}
                className={`py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider border cursor-pointer transition-colors ${
                  action === "add"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                ➕ Add Credits
              </button>
              <button
                type="button"
                onClick={() => setAction("deduct")}
                className={`py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider border cursor-pointer transition-colors ${
                  action === "deduct"
                    ? "bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-sm"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                }`}
              >
                ➖ Deduct Credits
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Credit Amount ($)
            </label>
            <input
              type="number"
              min={1}
              step={10}
              required
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono text-emerald-400 font-extrabold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
            />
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
              className={`px-6 py-2.5 rounded-xl text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer disabled:opacity-50 ${
                action === "add"
                  ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:opacity-90"
                  : "bg-gradient-to-r from-rose-600 to-rose-700 hover:opacity-90"
              }`}
            >
              {isSubmitting ? "Processing..." : action === "add" ? "Add Credits" : "Deduct Credits"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
