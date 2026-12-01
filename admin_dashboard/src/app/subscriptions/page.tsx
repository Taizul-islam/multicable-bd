"use client";

import AdminLayout from "@/components/AdminLayout";

export default function SubscriptionsPage() {
  return (
    <AdminLayout>
      <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
        <h3 className="text-xl font-black text-white tracking-tight">Active Subscriptions</h3>
        <p className="text-xs text-slate-400">Manage active user subscription packages, renewal dates, and device allowances.</p>
        <div className="py-20 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">
          No active subscription alerts. All services operating normally.
        </div>
      </div>
    </AdminLayout>
  );
}
