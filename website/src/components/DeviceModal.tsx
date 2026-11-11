"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { SupportedDevice, uploadImageFile } from "@/utils/adminApi";

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    name: string;
    category: string;
    image_url?: string;
    is_tbox?: boolean;
    description?: string;
    is_active: boolean;
  }) => Promise<void>;
  deviceToEdit?: SupportedDevice | null;
}

const CATEGORIES = [
  "Smart TV",
  "Streaming Stick",
  "Mobile & Tablet",
  "Desktop & Web",
];

const PRESET_LOGOS = [
  { label: "Apple TV", url: "/images/device-apple-tv.png" },
  { label: "Android TV", url: "/images/device-android-tv.png" },
  { label: "Samsung TV", url: "/images/device-samsung.png" },
  { label: "LG TV", url: "/images/device-lg.png" },
  { label: "Roku", url: "/images/device-roku.png" },
  { label: "Fire TV", url: "/images/device-fire-tv.png" },
  { label: "Chromecast", url: "/images/device-chromecast.png" },
];

export default function DeviceModal({
  isOpen,
  onClose,
  onSave,
  deviceToEdit,
}: DeviceModalProps) {
  const isEditing = Boolean(deviceToEdit);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Smart TV");
  const [imageUrl, setImageUrl] = useState("/images/device-apple-tv.png");
  const [isTbox, setIsTbox] = useState(false);
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (deviceToEdit) {
      setName(deviceToEdit.name || "");
      setCategory(deviceToEdit.category || "Smart TV");
      setImageUrl(deviceToEdit.image_url || "");
      setIsTbox(deviceToEdit.is_tbox ?? false);
      setDescription(deviceToEdit.description || "");
      setIsActive(deviceToEdit.is_active ?? true);
    } else {
      setName("");
      setCategory("Smart TV");
      setImageUrl("/images/device-apple-tv.png");
      setIsTbox(false);
      setDescription("");
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [deviceToEdit, isOpen]);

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
        setImageUrl(res.url);
        setIsTbox(false);
      } else {
        setErrorMsg(res.detail || "Failed to upload logo file.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Device Name is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        category,
        image_url: imageUrl.trim() || undefined,
        is_tbox: isTbox,
        description: description.trim() || undefined,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save device.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-lg w-full overflow-hidden text-slate-800 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] text-white p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
              {isEditing ? "EDIT SUPPORTED DEVICE" : "ADD SUPPORTED DEVICE"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit ${deviceToEdit?.name}` : "New Device Compatibility"}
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

          {/* Device Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Device Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Apple TV 4K, PlayStation 5"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Logo Image Upload & Presets Section */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold text-[#101e2e]">
                DEVICE LOGO IMAGE
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-bold text-slate-500">
                <input
                  type="checkbox"
                  checked={isTbox}
                  onChange={(e) => setIsTbox(e.target.checked)}
                  className="rounded text-[#f58220]"
                />
                <span>Render Multicable Badge</span>
              </label>
            </div>

            {!isTbox && (
              <>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <label className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#0c1826] hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md shrink-0">
                    <span>{isUploadingImage ? "⏳ Uploading..." : "📁 Upload Logo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    placeholder="Logo URL (e.g. /images/device-samsung.png)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono outline-none focus:ring-2 focus:ring-[#f58220]"
                  />
                </div>

                {/* Stock Logo Presets */}
                <div className="pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Stock Presets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_LOGOS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setImageUrl(preset.url);
                          setIsTbox(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer border ${
                          imageUrl === preset.url
                            ? "bg-[#f58220] text-white border-[#f58220]"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview Thumbnail */}
                {imageUrl && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Preview:
                    </span>
                    <div className="w-20 h-10 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center">
                      <Image
                        src={imageUrl}
                        alt="Logo Preview"
                        width={60}
                        height={30}
                        unoptimized
                        className="object-contain"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description / Compatibility Note
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Full 4K HDR streaming with AirPlay 2 integration."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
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
              <span>Visible on Public Devices Page</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Device" : "Create Device"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
