"use client";

import { useState } from "react";
import { AdminUser } from "@/utils/adminApi";

interface DeleteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  userToDelete?: AdminUser | null;
}

export default function DeleteUserModal({
  isOpen,
  onClose,
  onConfirm,
  userToDelete,
}: DeleteUserModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !userToDelete) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden text-slate-800 p-6 space-y-5 animate-scale-up text-center">
        {/* Warning Icon */}
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-2xl font-black">
          🗑️
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-900">Delete User Account?</h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Are you sure you want to permanently delete <strong className="text-slate-900">{userToDelete.name}</strong> ({userToDelete.email})? This action cannot be undone.
          </p>
        </div>

        {/* Account Details Box */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1">
          <div className="flex justify-between text-slate-500">
            <span>User ID:</span>
            <span className="font-bold text-slate-800">#{userToDelete.id}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Role:</span>
            <span className="font-bold text-slate-800">
              {userToDelete.is_admin ? "ADMINISTRATOR" : "CUSTOMER"}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-red-600/20 transition-all cursor-pointer disabled:opacity-70"
          >
            {isDeleting ? "Deleting..." : "Permanently Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
