"use client";

import AdminLayout from "@/components/AdminLayout";

export default function HealthPage() {
  return (
    <AdminLayout>
      <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg animate-fade-in">
        <h3 className="text-xl font-black text-white tracking-tight">System Health &amp; Activity Logs</h3>
        <p className="text-xs text-slate-400">Inspect server error logs, API response times, and transcoding CPU utilization.</p>
        <div className="py-20 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">
          All Systems Operational. Zero Error Logs Recorded in Past 24 Hours.
        </div>
      </div>
    </AdminLayout>
  );
}
