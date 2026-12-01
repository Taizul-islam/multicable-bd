"use client";

import AdminLayout from "@/components/AdminLayout";

export default function ServersPage() {
  return (
    <AdminLayout>
      <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
        <h3 className="text-xl font-black text-white tracking-tight">Xtream IPTV Servers &amp; Load Balancers</h3>
        <p className="text-xs text-slate-400">Configure FiberState origin servers, load balancers, and DNS proxy nodes.</p>
        <div className="py-20 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">
          Server #04 (US-East) - ONLINE (14.2% CPU Load)
        </div>
      </div>
    </AdminLayout>
  );
}
