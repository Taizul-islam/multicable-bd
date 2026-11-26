"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { BlogPost, uploadImageFile } from "@/utils/adminApi";

interface BlogPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    title: string;
    slug?: string;
    author: string;
    category: string;
    image: string;
    excerpt: string;
    content: string;
    is_published: boolean;
  }) => Promise<void>;
  postToEdit?: BlogPost | null;
  existingCategories?: string[];
}

const DEFAULT_CATEGORIES = [
  "Streaming Tips",
  "IPTV Guides",
  "Tech News",
  "Channel Updates",
];

const PRESET_IMAGES = [
  { label: "IPTV Family", url: "/images/about-experience.png" },
  { label: "Streaming Couple", url: "/images/blog-couple.png" },
  { label: "Home Theater", url: "/images/who-we-are-family.png" },
  { label: "4K Sports", url: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80" },
];

export default function BlogPostModal({
  isOpen,
  onClose,
  onSave,
  postToEdit,
  existingCategories = [],
}: BlogPostModalProps) {
  const isEditing = Boolean(postToEdit);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [author, setAuthor] = useState("Multicable BD Team");
  const [category, setCategory] = useState("Streaming Tips");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);

  const [image, setImage] = useState("/images/about-experience.png");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Combine default categories with any existing custom categories
  const allCategoryOptions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  useEffect(() => {
    if (postToEdit) {
      setTitle(postToEdit.title || "");
      setSlug(postToEdit.slug || "");
      setAuthor(postToEdit.author || "Multicable BD Team");
      setImage(postToEdit.image || "/images/about-experience.png");
      setExcerpt(postToEdit.excerpt || "");
      setContent(postToEdit.content || "");
      setIsPublished(postToEdit.is_published ?? true);

      const cat = postToEdit.category || "Streaming Tips";
      if (allCategoryOptions.includes(cat)) {
        setCategory(cat);
        setIsCustomCategoryMode(false);
        setCustomCategory("");
      } else {
        setCategory("__CUSTOM__");
        setIsCustomCategoryMode(true);
        setCustomCategory(cat);
      }
    } else {
      setTitle("");
      setSlug("");
      setAuthor("Multicable BD Team");
      setCategory("Streaming Tips");
      setIsCustomCategoryMode(false);
      setCustomCategory("");
      setImage("/images/about-experience.png");
      setExcerpt("");
      setContent("");
      setIsPublished(true);
    }
    setErrorMsg(null);
  }, [postToEdit, isOpen]);

  if (!isOpen) return null;

  const handleCategorySelectChange = (val: string) => {
    if (val === "__CUSTOM__") {
      setCategory("__CUSTOM__");
      setIsCustomCategoryMode(true);
    } else {
      setCategory(val);
      setIsCustomCategoryMode(false);
      setCustomCategory("");
    }
  };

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
        setImage(res.url);
      } else {
        setErrorMsg(res.detail || "Failed to upload image file.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Article Title is required.");
      return;
    }

    const finalCategory = isCustomCategoryMode
      ? customCategory.trim()
      : category.trim();

    if (!finalCategory) {
      setErrorMsg("Please specify or enter a Category.");
      return;
    }

    if (!excerpt.trim()) {
      setErrorMsg("Excerpt summary is required.");
      return;
    }

    if (!content.trim()) {
      setErrorMsg("Article content body is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        slug: slug.trim() || undefined,
        author: author.trim() || "Multicable BD Team",
        category: finalCategory,
        image: image.trim() || "/images/about-experience.png",
        excerpt: excerpt.trim(),
        content: content.trim(),
        is_published: isPublished,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save blog post.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-2xl w-full max-h-[90vh] overflow-y-auto text-slate-800 animate-scale-up">
        {/* Header */}
        <div className="bg-[#0c1826] text-white p-6 flex items-center justify-between sticky top-0 z-10">
          <div>
            <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block mb-0.5">
              {isEditing ? "EDIT BLOG ARTICLE" : "CREATE NEW BLOG ARTICLE"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit Post "${postToEdit?.title}"` : "New Article Post"}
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

          {/* Title Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Article Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 5 Essential Tips for Buffer-Free IPTV Streaming"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
            />
          </div>

          {/* Slug & Category Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                URL Slug (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 5-essential-tips-for-buffer-free-iptv"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={isCustomCategoryMode ? "__CUSTOM__" : category}
                onChange={(e) => handleCategorySelectChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
              >
                {allCategoryOptions.map((catOption) => (
                  <option key={catOption} value={catOption}>
                    {catOption}
                  </option>
                ))}
                <option value="__CUSTOM__">➕ Add Custom Category...</option>
              </select>

              {/* Custom Category Input Box if Mode Selected */}
              {isCustomCategoryMode && (
                <div className="mt-2 animate-fade-in">
                  <input
                    type="text"
                    required
                    placeholder="Type new category name (e.g. Sports Live)"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-orange-50/60 border border-orange-200 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-[#f58220]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Featured Image Upload & Preview Section */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold text-[#101e2e]">
                FEATURED ARTICLE IMAGE
              </label>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Upload File or Select Preset
              </span>
            </div>

            {/* File Upload Input Button */}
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

              <span className="text-slate-400 text-xs font-bold hidden sm:inline">OR</span>

              <input
                type="text"
                placeholder="Paste Image URL / Path (e.g. /images/blog-couple.png)"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-mono outline-none focus:ring-2 focus:ring-[#f58220]"
              />
            </div>

            {/* Quick Stock Presets */}
            <div className="pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Quick Sample Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImage(preset.url)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer border ${
                      image === preset.url
                        ? "bg-[#f58220] text-white border-[#f58220]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Image Preview Thumbnail Card */}
            {image && (
              <div className="pt-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Live Preview Thumbnail:
                </span>
                <div className="relative aspect-[16/9] w-full max-w-xs rounded-xl overflow-hidden border border-slate-300 bg-slate-200 shadow-sm">
                  <Image
                    src={image}
                    alt="Featured Image Preview"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Author Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Author Name
            </label>
            <input
              type="text"
              placeholder="e.g. Admin 1, Multicable BD Team"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-semibold outline-none"
            />
          </div>

          {/* Excerpt Summary */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Excerpt Summary <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              placeholder="Short summary preview for blog cards..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
          </div>

          {/* Content Body */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Article Content (Markdown or Text) <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={8}
              placeholder="Write full article body here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-normal outline-none"
            />
          </div>

          {/* Active Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
              />
              <span>Publish Article Immediately</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Article" : "Create Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
