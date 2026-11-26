"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearCurrentUser } from "@/utils/googleAuth";

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}

export default function LogoutModal({ isOpen, onClose, onConfirm }: LogoutModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirmLogout = () => {
    clearCurrentUser();
    if (onConfirm) {
      onConfirm();
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 text-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Red Logout Door Icon */}
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </div>

        {/* Title */}
        <h3 className="text-xl font-black text-[#101e2e] mb-2.5">
          Logout Account?
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xs mx-auto mb-8">
          Are you sure you want to log out? You will need to log back in to access your customer dashboard and subscriptions.
        </p>

        {/* Buttons Grid */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="w-full py-3.5 px-5 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            CANCEL
          </button>
          <button
            onClick={handleConfirmLogout}
            className="w-full py-3.5 px-5 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-red-500/25 transition-all transform active:scale-98 cursor-pointer"
          >
            YES, LOGOUT
          </button>
        </div>
      </div>
    </div>
  );
}
