"use client";

import { useState } from "react";
import { AdminUser } from "@/utils/adminApi";

interface SuspendUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  userToSuspend?: AdminUser | null;
}

export default function SuspendUserModal({
  isOpen,
  onClose,
  onConfirm,
  userToSuspend,
}: SuspendUserModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !userToSuspend) return null;

  const isSuspending = userToSuspend.is_active;

  const handleAction = async () => {
    setIsProcessing(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#111c2e] rounded-3xl border border-slate-800 p-6 sm:p-8 max-w-md w-full space-y-5 text-center shadow-2xl animate-scale-up text-slate-100">
        {/* Status Warning Icon */}
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-2xl font-black border ${
            isSuspending
              ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
              : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
          }`}
        >
          {isSuspending ? "⚠️" : "✅"}
        </div>

        <div>
          <h2 className="text-xl font-black text-white">
            {isSuspending ? "Suspend User Account?" : "Activate User Account?"}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            {isSuspending
              ? `Are you sure you want to suspend the account for ${userToSuspend.name} (${userToSuspend.email})? Active subscriptions and live streaming sessions will be disabled.`
              : `Are you sure you want to reactivate the account for ${userToSuspend.name} (${userToSuspend.email})?`}
          </p>
        </div>

        {/* User Account Info Box */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left text-xs space-y-1.5">
          <div className="flex justify-between text-slate-400">
            <span>Customer Account:</span>
            <span className="font-extrabold text-white">{userToSuspend.name}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Email Address:</span>
            <span className="font-mono text-slate-300">{userToSuspend.email}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Current Status:</span>
            <span className={`font-black uppercase ${userToSuspend.is_active ? "text-emerald-400" : "text-rose-400"}`}>
              {userToSuspend.is_active ? "Active" : "Suspended"}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAction}
            disabled={isProcessing}
            className={`flex-1 py-3 rounded-xl text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer disabled:opacity-50 ${
              isSuspending
                ? "bg-amber-600 hover:bg-amber-500 shadow-amber-600/30"
                : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30"
            }`}
          >
            {isProcessing ? "Processing..." : isSuspending ? "Yes, Suspend Account" : "Yes, Activate Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
