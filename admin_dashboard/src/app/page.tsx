"use client";

import AdminLayout from "@/components/AdminLayout";

export default function DashboardPage() {
  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#00a3da]/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#00a3da]/10 rounded-full blur-2xl group-hover:bg-[#00a3da]/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Connections</span>
              <span className="w-8 h-8 rounded-lg bg-[#00a3da]/20 text-[#00a3da] flex items-center justify-center font-bold">📡</span>
            </div>
            <div className="mt-4 relative z-10">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-white">1,482</span>
                <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">+14.2%</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Active streaming viewers</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-emerald-500/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Streams</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">🟢</span>
            </div>
            <div className="mt-4 relative z-10">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-white">248 / 250</span>
                <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">99.2%</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Channels online &amp; stable</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#f58220]/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#f58220]/10 rounded-full blur-2xl group-hover:bg-[#f58220]/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Server Bandwidth</span>
              <span className="w-8 h-8 rounded-lg bg-[#f58220]/20 text-[#f58220] flex items-center justify-center font-bold">⚡</span>
            </div>
            <div className="mt-4 relative z-10">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-white">42.8 Gbps</span>
                <span className="text-xs font-extrabold text-[#f58220] bg-[#f58220]/10 px-2 py-0.5 rounded-full">62% Capacity</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Total network throughput</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-purple-500/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reseller Credits</span>
              <span className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">💳</span>
            </div>
            <div className="mt-4 relative z-10">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-black text-white">$18,450</span>
                <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">+8.4%</span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">Total active balance</span>
            </div>
          </div>
        </div>

        {/* Server Load Graph */}
        <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 space-y-4 shadow-lg">
          <h3 className="text-base font-black text-white tracking-tight">Server Throughput &amp; Load</h3>
          <div className="h-64 w-full relative pt-2">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="iptvGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00a3da" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00a3da" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 120 Q 250 50, 500 100 T 1000 40 L 1000 200 L 0 200 Z"
                fill="url(#iptvGradient)"
              />
              <path
                d="M 0 120 Q 250 50, 500 100 T 1000 40"
                fill="none"
                stroke="#00a3da"
                strokeWidth="3"
              />
            </svg>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
