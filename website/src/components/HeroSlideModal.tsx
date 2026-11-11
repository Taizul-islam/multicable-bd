"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { HeroSlide, uploadImageFile } from "@/utils/adminApi";

interface HeroSlideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    badge: string;
    headline: string;
    description: string;
    bg_image: string;
    order_num: number;
    is_active: boolean;
  }) => Promise<void>;
  slideToEdit?: HeroSlide | null;
}

const PRESET_BG_IMAGES = [
  { label: "IPTV Cinema", url: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80" },
  { label: "Living Room HD", url: "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80" },
  { label: "Home Theater", url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=2000&q=80" },
];

export default function HeroSlideModal({
  isOpen,
  onClose,
  onSave,
  slideToEdit,
}: HeroSlideModalProps) {
  const isEditing = Boolean(slideToEdit);

  const [badge, setBadge] = useState("ENTERTAINMENT IN HD");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [bgImage, setBgImage] = useState("https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80");
  const [orderNum, setOrderNum] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (slideToEdit) {
      setBadge(slideToEdit.badge || "ENTERTAINMENT IN HD");
      setHeadline(slideToEdit.headline || "");
      setDescription(slideToEdit.description || "");
      setBgImage(slideToEdit.bg_image || "");
      setOrderNum(slideToEdit.order_num ?? 1);
      setIsActive(slideToEdit.is_active ?? true);
    } else {
      setBadge("ENTERTAINMENT IN HD");
      setHeadline("");
      setDescription("");
      setBgImage("https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80");
      setOrderNum(1);
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [slideToEdit, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg("Image size exceeds 10MB limit.");
        return;
      }
      setIsUploadingImage(true);
      setErrorMsg(null);
      const res = await uploadImageFile(file);
      setIsUploadingImage(false);
      if (res.success && res.url) {
        setBgImage(res.url);
      } else {
        setErrorMsg(res.detail || "Failed to upload image file.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!headline.trim()) {
      setErrorMsg("Headline Title is required.");
      return;
    }

    if (!description.trim()) {
      setErrorMsg("Subtitle Description is required.");
      return;
    }

    if (!bgImage.trim()) {
      setErrorMsg("Background Image URL/Path is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        badge: badge.trim() || "ENTERTAINMENT IN HD",
        headline: headline.trim(),
        description: description.trim(),
        bg_image: bgImage.trim(),
        order_num: Number(orderNum) || 0,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save hero slide.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-xl w-full overflow-hidden text-slate-800 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] text-white p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
              {isEditing ? "EDIT HERO SLIDE" : "NEW HERO SLIDE"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit Slide #${slideToEdit?.id}` : "Create Hero Slide"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Badge Tag & Order Number Row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Badge Tag <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. ENTERTAINMENT IN HD"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold uppercase tracking-wider outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={orderNum}
                onChange={(e) => setOrderNum(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-extrabold outline-none"
              />
            </div>
          </div>

          {/* Headline Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Headline Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 250+ Live Channels & On-Demand Movies, Serials & Entertainment"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-extrabold text-slate-900 outline-none"
            />
          </div>

          {/* Subtitle Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subtitle Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Enjoy 250+ live TV channels and a huge library of on-demand movies, all in stunning HD..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
          </div>

          {/* Background Image Upload & Presets */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold text-[#101e2e]">
                BACKGROUND IMAGE
              </label>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Upload or Paste URL
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md shrink-0">
                <span>{isUploadingImage ? "⏳ Uploading..." : "📁 Upload Image File"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                placeholder="Image URL (e.g. /images/uploads/hero.png)"
                value={bgImage}
                onChange={(e) => setBgImage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono outline-none focus:ring-2 focus:ring-[#f58220]"
              />
            </div>

            {/* Presets */}
            <div className="pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Sample Background Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_BG_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setBgImage(preset.url)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer border ${
                      bgImage === preset.url
                        ? "bg-[#f58220] text-white border-[#f58220]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Image Preview Card */}
            {bgImage && (
              <div className="pt-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Live Preview Thumbnail:
                </span>
                <div className="relative aspect-[21/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                  <Image
                    src={bgImage}
                    alt="Hero Background Preview"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent p-3 flex flex-col justify-end text-white">
                    <span className="text-[8px] font-black uppercase bg-[#f58220] px-1.5 py-0.5 rounded w-fit mb-0.5">
                      {badge || "BADGE"}
                    </span>
                    <span className="text-[10px] font-extrabold truncate">{headline || "Slide Headline"}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Active Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
              />
              <span>Published &amp; Active on Hero Slider</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Update Slide" : "Create Slide"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
