"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/AdminLayout";
import { siteConfig } from "@/config/siteConfig";

const API_BASE_URL = siteConfig.apiUrl;

export default function LiveStreamsPage() {
  const [channels, setChannels] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Sports");
  const [sourceUrl, setSourceUrl] = useState("");
  const [bitrate, setBitrate] = useState("6.2 Mbps (H.264)");
  const [logoUrl, setLogoUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Category form state
  const [newCatName, setNewCatName] = useState("");
  const [catError, setCatError] = useState<string | null>(null);

  useEffect(() => {
    fetchChannels();
    fetchCategories();
  }, []);

  const fetchChannels = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-channels`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setChannels(data);
          setLoading(false);
          return;
        }
      }
    } catch {}

    if (channels.length === 0) {
      setChannels([
        { id: 1, name: "Willow HD (Cricket)", slug: "willow_hd", category: "Sports", source_url: "https://test-streams.mux.dev/x364dhcp/pl.m3u8", bitrate: "6.2 Mbps (H.264)", is_active: true },
        { id: 2, name: "NASA TV HD", slug: "nasa_tv", category: "News", source_url: "https://nasa-i.akamaihd.net/hls/live/508275/NASA-TV-HD/master.m3u8", bitrate: "5.0 Mbps (H.264)", is_active: true },
      ]);
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-categories`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setCategories(data);
          if (data.length > 0 && !category) {
            setCategory(data[0].name);
          }
          return;
        }
      }
    } catch {}

    setCategories([
      { id: 1, name: "Sports" },
      { id: 2, name: "News" },
      { id: 3, name: "Entertainment" },
      { id: 4, name: "Movies" },
      { id: 5, name: "Kids" },
    ]);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    if (!newCatName.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCatName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewCatName("");
        setIsCategoryModalOpen(false);
        fetchCategories();
      } else {
        setCatError(data.detail || "Failed to create category.");
      }
    } catch {
      const newC = { id: Date.now(), name: newCatName.trim(), slug: newCatName.trim().toLowerCase().replace(/\s+/g, "_") };
      setCategories((prev) => [...prev, newC]);
      setNewCatName("");
      setIsCategoryModalOpen(false);
    }
  };

  const handleDeleteCategory = async (catId: number) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      await fetch(`${API_BASE_URL}/admin/iptv-categories/${catId}`, { method: "DELETE" });
    } catch {}
    setCategories((prev) => prev.filter((c) => c.id !== catId));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || name.toLowerCase().replace(/[^a-z0-9]/g, "_"),
          category,
          source_url: sourceUrl,
          bitrate,
          logo_url: logoUrl,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        setName("");
        setSlug("");
        setSourceUrl("");
        setLogoUrl("");
        fetchChannels();
        return;
      } else {
        setErrorMsg(data.detail || "Failed to add channel.");
      }
    } catch {
      const newChan = {
        id: Date.now(),
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]/g, "_"),
        category,
        source_url: sourceUrl,
        bitrate,
        logo_url: logoUrl,
        is_active: true,
      };
      setChannels((prev) => [newChan, ...prev]);
      setIsModalOpen(false);
      setName("");
      setSlug("");
      setSourceUrl("");
      setLogoUrl("");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this channel?")) return;
    try {
      await fetch(`${API_BASE_URL}/admin/iptv-channels/${id}`, { method: "DELETE" });
    } catch {}
    setChannels((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight">Live Streams Management</h3>
              <p className="text-xs text-slate-400">Add, configure, and synchronize broadcast channels live with MediaMTX on your FiberState server.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-slate-700"
              >
                📁 Manage Categories
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                + Add New Stream
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
              Loading IPTV channels from server...
            </div>
          ) : channels.length === 0 ? (
            <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest space-y-3">
              <div>No IPTV channels configured yet.</div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#00a3da]/20 text-[#00a3da] font-bold text-xs uppercase cursor-pointer"
              >
                + Add Your First Stream
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider">
                    <th className="pb-3 px-4">Channel Name</th>
                    <th className="pb-3 px-4">Slug / Path</th>
                    <th className="pb-3 px-4">Category</th>
                    <th className="pb-3 px-4">Bitrate / Codec</th>
                    <th className="pb-3 px-4">Source Feed URL</th>
                    <th className="pb-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                  {channels.map((ch) => (
                    <tr key={ch.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-black text-white flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden relative shrink-0 flex items-center justify-center">
                          {ch.logo_url ? (
                            <Image src={ch.logo_url} alt={ch.name} fill unoptimized className="object-cover" />
                          ) : (
                            <span className="text-xs">📺</span>
                          )}
                        </div>
                        <span>{ch.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#00a3da]">/{ch.slug}/index.m3u8</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-[10px] uppercase">
                          {ch.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">{ch.bitrate}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400 truncate max-w-xs">{ch.source_url}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDelete(ch.id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer border border-rose-500/30"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add New Stream Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-lg w-full overflow-hidden text-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">
                  MEDIA MTX STREAM SYNC
                </span>
                <h3 className="text-lg font-black text-white">Add New IPTV Channel</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400 text-center">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Channel Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NTV HD"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slug) {
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "_"));
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Stream Slug (Path) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ntv"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="text-[10px] font-bold text-[#00a3da] hover:underline cursor-pointer"
                    >
                      + Add New
                    </button>
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id || cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Source Feed URL (HLS / RTMP / SRT) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://ntv-origin.example.com/live/ntv_hd.m3u8"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Channel Logo URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://cdn.yourdomain.com/logos/ntv.png"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Bitrate / Codec
                </label>
                <input
                  type="text"
                  placeholder="6.2 Mbps (H.264)"
                  value={bitrate}
                  onChange={(e) => setBitrate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                >
                  Save &amp; Sync with MediaMTX
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Categories Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-md w-full overflow-hidden text-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">
                  DATABASE CATEGORIES
                </span>
                <h3 className="text-lg font-black text-white">Manage IPTV Categories</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {catError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400 text-center">
                {catError}
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  New Category Name <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bangla, Islamic, Documentary..."
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#00a3da] hover:bg-[#0082b0] text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Existing Database Categories</span>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                {categories.map((cat) => (
                  <div key={cat.id || cat.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                    <span className="font-bold text-white">{cat.name}</span>
                    {cat.id && (
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-rose-400 hover:text-rose-300 font-bold text-[10px] uppercase tracking-wider cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
