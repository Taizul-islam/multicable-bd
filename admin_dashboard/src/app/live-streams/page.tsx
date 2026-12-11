"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/AdminLayout";
import { siteConfig } from "@/config/siteConfig";
import { fetch } from "@/utils/adminApi";

const API_BASE_URL = siteConfig.apiUrl;

export default function LiveStreamsPage() {
  const [channels, setChannels] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isM3uModalOpen, setIsM3uModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [editingChannelId, setEditingChannelId] = useState<number | null>(null);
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

  // M3U Import state
  const [m3uContent, setM3uContent] = useState("");
  const [m3uLoading, setM3uLoading] = useState(false);
  const [m3uSuccessMsg, setM3uSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchChannels();
    fetchCategories();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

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

  const handleImportM3u = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!m3uContent.trim()) return;
    setM3uLoading(true);
    setM3uSuccessMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/iptv-channels/import-m3u`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ m3u_content: m3uContent }),
      });
      const data = await res.json();
      if (res.ok) {
        setM3uSuccessMsg(data.message || "Successfully imported channels!");
        setM3uContent("");
        setTimeout(() => {
          setIsM3uModalOpen(false);
          setM3uSuccessMsg(null);
          fetchChannels();
        }, 1500);
      } else {
        alert(data.detail || "Failed to import M3U playlist.");
      }
    } catch {
      alert("Network error while importing M3U playlist.");
    }
    setM3uLoading(false);
  };

  const handleOpenAdd = () => {
    setEditingChannelId(null);
    setName("");
    setSlug("");
    setSourceUrl("");
    setLogoUrl("");
    setBitrate("6.2 Mbps (H.264)");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ch: any) => {
    setEditingChannelId(ch.id);
    setName(ch.name);
    setSlug(ch.slug);
    setCategory(ch.category || "Sports");
    setSourceUrl(ch.source_url);
    setBitrate(ch.bitrate || "6.2 Mbps (H.264)");
    setLogoUrl(ch.logo_url || "");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const url = editingChannelId
      ? `${API_BASE_URL}/admin/iptv-channels/${editingChannelId}`
      : `${API_BASE_URL}/admin/iptv-channels`;
    const method = editingChannelId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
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
        setEditingChannelId(null);
        setName("");
        setSlug("");
        setSourceUrl("");
        setLogoUrl("");
        fetchChannels();
        return;
      } else {
        setErrorMsg(data.detail || "Failed to save channel.");
      }
    } catch {
      if (editingChannelId) {
        setChannels((prev) =>
          prev.map((c) => (c.id === editingChannelId ? { ...c, name, slug, category, source_url: sourceUrl, bitrate, logo_url: logoUrl } : c))
        );
      } else {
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
      }
      setIsModalOpen(false);
      setEditingChannelId(null);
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

  const filteredChannels = channels.filter((ch) => {
    const matchesSearch =
      ch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || ch.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredChannels.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedChannels = filteredChannels.slice(startIndex, startIndex + itemsPerPage);

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-in pb-12">
        {/* Sticky Top Section */}
        <div className="sticky top-0 z-20 bg-[#0c1826]/95 backdrop-blur-md pt-2 pb-5 space-y-4 border-b border-slate-800/80 px-2">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>📡</span> Live Streams Management
              </h3>
              <p className="text-xs text-slate-400 mt-1">Add, configure, and synchronize broadcast channels live with MediaMTX on your FiberState server.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsM3uModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-slate-700 shadow-sm"
              >
                📥 Import M3U
              </button>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-slate-700 shadow-sm"
              >
                📁 Manage Categories
              </button>
              <button
                onClick={handleOpenAdd}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                + Add New Stream
              </button>
            </div>
          </div>

          {/* Search Bar & Category Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  placeholder="Search channels by name, slug..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full sm:w-48 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id || cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs font-bold text-slate-400 px-2">
              Showing <span className="text-[#00a3da]">{filteredChannels.length}</span> of {channels.length} channels
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-2">
          {loading ? (
            <div className="py-24 text-center">
              <div className="w-10 h-10 border-4 border-[#00a3da] border-t-transparent rounded-full animate-spin mx-auto shadow-lg" />
            </div>
          ) : filteredChannels.length === 0 ? (
            <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest space-y-3">
              <div>No IPTV channels found matching &quot;{searchQuery}&quot; {selectedCategory !== "All" ? `in category "${selectedCategory}"` : ""}.</div>
              {(searchQuery || selectedCategory !== "All") && (
                <button
                  onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs uppercase cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-900/40">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider bg-slate-900/60">
                      <th className="py-3.5 px-5">Channel Name</th>
                      <th className="py-3.5 px-5">Slug / Path</th>
                      <th className="py-3.5 px-5">Category</th>
                      <th className="py-3.5 px-5">Bitrate / Codec</th>
                      <th className="py-3.5 px-5">Source Feed URL</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium text-slate-200">
                    {paginatedChannels.map((ch) => (
                      <tr key={ch.id} className="hover:bg-slate-800/60 transition-all">
                        <td className="py-4 px-5 font-black text-white flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden relative shrink-0 flex items-center justify-center shadow-xs">
                            {ch.logo_url ? (
                              <Image src={ch.logo_url} alt={ch.name} fill unoptimized className="object-cover" />
                            ) : (
                              <span className="text-sm">📺</span>
                            )}
                          </div>
                          <div>
                            <span className="block text-white font-black text-sm">{ch.name}</span>
                            <span className="block text-[10px] text-slate-400 font-mono">ID: #{ch.id}</span>
                          </div>
                        </td>
                        <td className="py-4 px-5 font-mono text-[#00a3da] font-bold">/{ch.slug}/index.m3u8</td>
                        <td className="py-4 px-5">
                          <span className="px-3 py-1 rounded-full bg-[#00a3da]/10 text-[#00a3da] border border-[#00a3da]/20 font-extrabold text-[10px] uppercase">
                            {ch.category}
                          </span>
                        </td>
                        <td className="py-4 px-5 font-mono text-slate-300">{ch.bitrate}</td>
                        <td className="py-4 px-5 font-mono text-slate-400 truncate max-w-xs">{ch.source_url}</td>
                        <td className="py-4 px-5 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEdit(ch)}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-blue-500/30 shadow-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(ch.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer border border-rose-500/30 shadow-xs"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 px-2">
                <span className="text-xs text-slate-400 font-medium">
                  Showing {filteredChannels.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredChannels.length)} of {filteredChannels.length} channels
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-all cursor-pointer border border-slate-700"
                  >
                    First
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-all cursor-pointer border border-slate-700"
                  >
                    Previous
                  </button>

                  <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-black text-white">
                    Page <span className="text-[#00a3da]">{currentPage}</span> of {totalPages}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-all cursor-pointer border border-slate-700"
                  >
                    Next
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-700 transition-all cursor-pointer border border-slate-700"
                  >
                    Last
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Stream Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-lg w-full overflow-hidden text-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">
                  MEDIA MTX STREAM SYNC
                </span>
                <h3 className="text-lg font-black text-white">
                  {editingChannelId ? "Edit IPTV Channel" : "Add New IPTV Channel"}
                </h3>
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

            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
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
                    if (!slug && !editingChannelId) {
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
                  {editingChannelId ? "Update & Sync Stream" : "Save & Sync with MediaMTX"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import M3U Playlist Modal */}
      {isM3uModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#111c2e] rounded-3xl shadow-2xl border border-slate-800 max-w-xl w-full overflow-hidden text-slate-100 p-6 sm:p-8 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold text-[#00a3da] uppercase tracking-widest block">
                  BULK M3U PLAYLIST INGESTION
                </span>
                <h3 className="text-lg font-black text-white">Import Channels from M3U</h3>
              </div>
              <button
                onClick={() => setIsM3uModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {m3uSuccessMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 text-center animate-fade-in">
                {m3uSuccessMsg}
              </div>
            )}

            <form onSubmit={handleImportM3u} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                  Paste .m3u Playlist Content <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={8}
                  placeholder={`#EXTM3U\n#EXTINF:-1 tvg-id="" tvg-logo="https://..." group-title="News",Channel Name\nhttps://stream.example.com/live/playlist.m3u8`}
                  value={m3uContent}
                  onChange={(e) => setM3uContent(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00a3da]"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Automatically parses #EXTINF metadata (names, logos, categories) and stream URLs.
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsM3uModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={m3uLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00a3da] to-[#f58220] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {m3uLoading ? "Importing Channels..." : "Import & Sync All Channels"}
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
              ↓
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
