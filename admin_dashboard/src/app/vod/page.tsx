"use client";

import AdminLayout from "@/components/AdminLayout";

export default function VodPage() {
  return (
    <AdminLayout>
      <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
        <h3 className="text-xl font-black text-white tracking-tight">VOD / Movies Library Management</h3>
        <p className="text-xs text-slate-400">Manage on-demand video assets, categories, movie posters, and series metadata.</p>
        <div className="py-20 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">
          VOD Library Catalog (12K+ Movies &amp; Series Loaded)
        </div>
      </div>
    </AdminLayout>
  );
}
