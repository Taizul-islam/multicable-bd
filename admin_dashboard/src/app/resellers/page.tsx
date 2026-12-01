"use client";

import AdminLayout from "@/components/AdminLayout";

export default function ResellersPage() {
  return (
    <AdminLayout>
      <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
        <h3 className="text-xl font-black text-white tracking-tight">Resellers &amp; Clients Management</h3>
        <p className="text-xs text-slate-400">Monitor reseller credit balances, sub-accounts, and client streaming lines.</p>
        <div className="py-20 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">
          Active Resellers: 42 | Total Sub-Clients: 1,840
        </div>
      </div>
    </AdminLayout>
  );
}
