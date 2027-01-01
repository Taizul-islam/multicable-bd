"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { TvAppSlide, uploadImageFile } from "@/utils/adminApi";

interface TvAppSlideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    title: string;
    image_url: string;
    target_type?: string;
    target_value?: string;
    order_num: number;
    is_active: boolean;
  }) => Promise<void>;
  slideToEdit?: TvAppSlide | null;
}

const TARGET_TYPES = [
  { label: "Category", value: "category" },
  { label: "Live Channel", value: "channel" },
  { label: "Video On Demand (VOD)", value: "vod" },
  { label: "External Link / Deep Link", value: "external_link" },
];

export default function TvAppSlideModal({
  isOpen,
  onClose,
  onSave,
  slideToEdit,
}: TvAppSlideModalProps) {
  const isEditing = Boolean(slideToEdit);

  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [targetType, setTargetType] = useState("category");
  const [targetValue, setTargetValue] = useState("");
  const [orderNum, setOrderNum] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (slideToEdit) {
      setTitle(slideToEdit.title || "");
      setImageUrl(slideToEdit.image_url || "");
      setTargetType(slideToEdit.target_type || "category");
      setTargetValue(slideToEdit.target_value || "");
      setOrderNum(slideToEdit.order_num ?? 1);
      setIsActive(slideToEdit.is_active ?? true);
    } else {
      setTitle("");
      setImageUrl("https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1920&q=80");
      setTargetType("category");
      setTargetValue("");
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
      try {
        const res = await uploadImageFile(file);
        if (res.success && res.url) {
          setImageUrl(res.url);
        } else {
          setErrorMsg(res.detail || "Failed to upload image file.");
        }
      } catch (err: any) {
        setErrorMsg(err?.message || "Failed to upload image file.");
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Banner Slide Title is required.");
      return;
    }

    if (!imageUrl.trim()) {
      setErrorMsg("Banner Image URL / File is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        image_url: imageUrl.trim(),
        target_type: targetType,
        target_value: targetValue.trim(),
        order_num: Number(orderNum) || 0,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save TV app slide.");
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
              {isEditing ? "EDIT TV APP BANNER" : "NEW TV APP CAROUSEL BANNER"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit Slide "${slideToEdit?.title}"` : "Create TV App Slide"}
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

          {/* Banner Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Banner Slide Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Live Sports Special, Premier Movies Carousel"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-900 outline-none"
            />
          </div>

          {/* Target Type & Target Value Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Action Type
              </label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
              >
                {TARGET_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Value / Link / ID
              </label>
              <input
                type="text"
                placeholder="e.g. Sports, 104, or URL"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono outline-none"
              />
            </div>
          </div>

          {/* Display Order Arrangement */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Display Order Arrangement Sequence (e.g. 1, 2, 3)
            </label>
            <input
              type="number"
              min={0}
              value={orderNum}
              onChange={(e) => setOrderNum(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-extrabold outline-none"
            />
          </div>

          {/* Banner Image Upload & Live Preview Section */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold text-[#101e2e]">
                TV CAROUSEL BANNER IMAGE
              </label>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Upload File or Enter URL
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
                placeholder="Image URL (e.g. /images/uploads/tv_slide.png)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono outline-none focus:ring-2 focus:ring-[#f58220]"
              />
            </div>

            {/* Live Image Preview Card */}
            {imageUrl && (
              <div className="pt-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  TV Banner Preview Thumbnail:
                </span>
                <div className="relative aspect-[16/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-300 bg-slate-900 shadow-sm">
                  <Image
                    src={imageUrl}
                    alt="TV App Banner Preview"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 flex flex-col justify-end text-white">
                    <span className="text-[10px] font-extrabold truncate">{title || "TV Slide Title"}</span>
                    {targetValue && (
                      <span className="text-[8px] font-mono text-orange-400">Target: {targetType} ({targetValue})</span>
                    )}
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
              <span>Published &amp; Active for Android TV App</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Banner" : "Create Banner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
