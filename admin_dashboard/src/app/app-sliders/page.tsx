"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminLayout from "@/components/AdminLayout";
import TvAppSlideModal from "@/components/TvAppSlideModal";
import {
  TvAppSlide,
  fetchTvAppSlides,
  createTvAppSlide,
  updateTvAppSlide,
  toggleTvAppSlideStatus,
  deleteTvAppSlide,
} from "@/utils/adminApi";

export default function AppSlidersPage() {
  const [slides, setSlides] = useState<TvAppSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<TvAppSlide | null>(null);
  const [deletingSlide, setDeletingSlide] = useState<TvAppSlide | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSlides = async () => {
    setLoading(true);
    try {
      const data = await fetchTvAppSlides();
      setSlides(data);
    } catch (err) {
      console.error("Failed to load TV App Slides:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  const showStatus = (text: string, type: "success" | "error" = "success") => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleOpenAddModal = () => {
    setEditingSlide(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (slide: TvAppSlide) => {
    setEditingSlide(slide);
    setIsModalOpen(true);
  };

  const handleSaveSlide = async (formData: {
    title: string;
    image_url: string;
    target_type?: string;
    target_value?: string;
    order_num: number;
    is_active: boolean;
  }) => {
    if (editingSlide) {
      const res = await updateTvAppSlide(editingSlide.id, formData);
      if (res.success && res.slide) {
        setSlides((prev) => prev.map((s) => (s.id === res.slide!.id ? res.slide! : s)));
        showStatus(`Slide "${res.slide.title}" updated successfully.`);
      } else {
        showStatus(res.detail || "Failed to update TV app slide.", "error");
      }
    } else {
      const res = await createTvAppSlide(formData);
      if (res.success && res.slide) {
        setSlides((prev) => [res.slide!, ...prev]);
        showStatus(`Slide "${res.slide.title}" created successfully.`);
      } else {
        showStatus(res.detail || "Failed to create TV app slide.", "error");
      }
    }
  };

  const handleToggleStatus = async (slide: TvAppSlide) => {
    const newStatus = !slide.is_active;
    const res = await toggleTvAppSlideStatus(slide.id, newStatus);
    if (res.success && res.slide) {
      setSlides((prev) => prev.map((s) => (s.id === slide.id ? res.slide! : s)));
      showStatus(`Slide "${slide.title}" status changed to ${newStatus ? "Active" : "Disabled"}.`);
    } else {
      showStatus(res.detail || "Failed to change slide status.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingSlide) return;
    setIsDeleting(true);
    const res = await deleteTvAppSlide(deletingSlide.id);
    setIsDeleting(false);
    if (res.success) {
      setSlides((prev) => prev.filter((s) => s.id !== deletingSlide.id));
      showStatus(`Slide "${deletingSlide.title}" deleted.`);
      setDeletingSlide(null);
    } else {
      showStatus(res.detail || "Failed to delete slide.", "error");
    }
  };

  const activeCount = slides.filter((s) => s.is_active).length;

  return (
    <AdminLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Status Notification Banner */}
        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border text-xs font-bold shadow-md flex items-center justify-between ${
              statusMsg.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/30 text-rose-400"
            }`}
          >
            <span>{statusMsg.text}</span>
            <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-white font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Top Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#00a3da]/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Banners</span>
              <span className="w-8 h-8 rounded-lg bg-[#00a3da]/20 text-[#00a3da] flex items-center justify-center font-bold">🖼️</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">{slides.length}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Configured TV App slides</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-emerald-500/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Sliders</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">🟢</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-3xl font-black text-white">{activeCount}</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Currently visible on TV App</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-[#f58220]/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Primary Target</span>
              <span className="w-8 h-8 rounded-lg bg-[#f58220]/20 text-[#f58220] flex items-center justify-center font-bold">🎯</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-2xl font-black text-white capitalize">Category / VOD</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Deep link action mapping</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 shadow-md relative overflow-hidden group hover:border-purple-500/50 transition-all">
            <div className="flex items-center justify-between relative z-10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">App Sync Status</span>
              <span className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">📡</span>
            </div>
            <div className="mt-4 relative z-10">
              <span className="text-xl font-black text-emerald-400">Synced</span>
              <span className="text-[11px] text-slate-400 mt-1 block">Xtream &amp; REST API Online</span>
            </div>
          </div>
        </div>

        {/* Page Header & Action Bar */}
        <div className="rounded-2xl bg-[#111c2e] border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f58220]/10 border border-[#f58220]/30 text-[#f58220] font-black text-[10px] uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
              ANDROID TV APP HOMESCREEN
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Android TV App Carousel Banners</h1>
            <p className="text-xs text-slate-400 mt-1">
              Upload banner images, arrange sequence order (<code className="text-orange-400">order_num</code>), configure deep links, and manage homepage carousel slides.
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:opacity-90 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all cursor-pointer shrink-0 flex items-center justify-center gap-2"
          >
            <span>➕ ADD TV APP SLIDE</span>
          </button>
        </div>

        {/* Banners Grid */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-wider">
            Loading TV App Carousel Banners...
          </div>
        ) : slides.length === 0 ? (
          <div className="py-20 text-center bg-[#111c2e] rounded-2xl border border-dashed border-slate-800 space-y-4">
            <div className="text-4xl">📺</div>
            <div className="text-slate-400 font-extrabold text-xs uppercase tracking-wider">
              No TV app carousel banners configured yet.
            </div>
            <button
              onClick={handleOpenAddModal}
              className="px-5 py-2.5 rounded-xl bg-[#f58220]/20 hover:bg-[#f58220]/30 text-[#f58220] border border-[#f58220]/30 font-extrabold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              ➕ Upload First Banner Slide
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {slides.map((slide, idx) => (
              <div
                key={`tv-slide-${slide.id}-${idx}`}
                className="rounded-2xl border border-slate-800 bg-[#111c2e] overflow-hidden shadow-md hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Banner Image Preview Card */}
                  <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                    <Image
                      src={slide.image_url}
                      alt={slide.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent p-4 flex flex-col justify-between text-white">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-orange-400 font-mono font-black text-[10px] border border-orange-500/30">
                          ORDER #{slide.order_num}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                            slide.is_active
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : "bg-slate-800 text-slate-400 border-slate-700"
                          }`}
                        >
                          {slide.is_active ? "ACTIVE" : "DISABLED"}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-black text-base leading-tight text-white truncate">
                          {slide.title}
                        </h3>
                        {slide.target_value && (
                          <span className="text-[10px] font-mono text-slate-300 block mt-0.5">
                            Target: {slide.target_type} ({slide.target_value})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="p-4 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleToggleStatus(slide)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                      slide.is_active
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                    }`}
                  >
                    {slide.is_active ? "⏸ Disable Slide" : "▶ Enable Slide"}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(slide)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-extrabold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => setDeletingSlide(slide)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-extrabold text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TvAppSlideModal Modal */}
        <TvAppSlideModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveSlide}
          slideToEdit={editingSlide}
        />

        {/* Delete Confirmation Modal */}
        {deletingSlide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
            <div className="bg-[#111c2e] rounded-3xl border border-slate-800 p-6 sm:p-8 max-w-md w-full space-y-4 text-center shadow-2xl animate-scale-up">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black text-2xl mx-auto border border-rose-500/30">
                ⚠️
              </div>
              <h3 className="text-xl font-black text-white">Delete TV App Slide?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to delete <strong className="text-white">&quot;{deletingSlide.title}&quot;</strong>? This action will remove the slide from the TV app carousel.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setDeletingSlide(null)}
                  disabled={isDeleting}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Yes, Delete Slide"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
