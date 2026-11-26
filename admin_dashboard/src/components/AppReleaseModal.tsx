"use client";

import { useState, useEffect } from "react";
import { AppRelease } from "@/utils/adminApi";

interface AppReleaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    platform: string;
    version: string;
    download_url: string;
    downloader_code?: string;
    file_size?: string;
    notes?: string;
    is_active: boolean;
  }) => Promise<void>;
  appToEdit?: AppRelease | null;
}

export default function AppReleaseModal({
  isOpen,
  onClose,
  onSave,
  appToEdit,
}: AppReleaseModalProps) {
  const isEditing = Boolean(appToEdit);

  const [platform, setPlatform] = useState("Android TV & Mobile APK");
  const [version, setVersion] = useState("v2.4.1");
  const [downloadUrl, setDownloadUrl] = useState("https://play.google.com/store/apps/details?id=com.multicablebd.user");
  const [downloaderCode, setDownloaderCode] = useState("279410");
  const [fileSize, setFileSize] = useState("68.4 MB");
  const [notes, setNotes] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (appToEdit) {
      setPlatform(appToEdit.platform || "Android TV & Mobile APK");
      setVersion(appToEdit.version || "v2.4.1");
      setDownloadUrl(appToEdit.download_url || "");
      setDownloaderCode(appToEdit.downloader_code || "");
      setFileSize(appToEdit.file_size || "68.4 MB");
      setNotes(appToEdit.notes || "");
      setIsActive(appToEdit.is_active ?? true);
    } else {
      setPlatform("Android TV & Mobile APK");
      setVersion("v2.4.1");
      setDownloadUrl("https://play.google.com/store/apps/details?id=com.multicablebd.user");
      setDownloaderCode("279410");
      setFileSize("68.4 MB");
      setNotes("");
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [appToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!platform.trim()) {
      setErrorMsg("Platform name is required.");
      return;
    }

    if (!downloadUrl.trim()) {
      setErrorMsg("Download URL / Link is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        platform: platform.trim(),
        version: version.trim() || "v1.0.0",
        download_url: downloadUrl.trim(),
        downloader_code: downloaderCode.trim() || undefined,
        file_size: fileSize.trim() || undefined,
        notes: notes.trim() || undefined,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save app release.");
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
              {isEditing ? "EDIT APP RELEASE" : "NEW APP DOWNLOAD RELEASE"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit ${appToEdit?.platform}` : "Add App Release"}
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

          {/* Platform Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Platform <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Android TV & Mobile APK, Amazon FireStick"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
            />
          </div>

          {/* Version & File Size Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Version Tag <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. v2.4.1"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                File Size
              </label>
              <input
                type="text"
                placeholder="e.g. 68.4 MB"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
              />
            </div>
          </div>

          {/* Download URL */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Direct Download URL / App Store Link <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://play.google.com/store/apps/details?id=com.multicablebd.user"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono outline-none"
            />
          </div>

          {/* Downloader Code (FireStick / Android) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              FireStick Downloader Numeric Code (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 279410"
              value={downloaderCode}
              onChange={(e) => setDownloaderCode(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono font-black outline-none"
            />
          </div>

          {/* Release Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Release Notes / Updates
            </label>
            <textarea
              rows={3}
              placeholder="Release updates summary..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              <span>Available &amp; Active Download</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Release" : "Publish Release"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
