"use client";

import { useState, useEffect } from "react";
import { FaqItem } from "@/utils/adminApi";

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    question: string;
    answer: string;
    category: string;
    is_active: boolean;
  }) => Promise<void>;
  faqToEdit?: FaqItem | null;
  existingCategories?: string[];
}

const DEFAULT_CATEGORIES = [
  "General",
  "Packages & Billing",
  "Streaming & Quality",
  "Devices & Setup",
];

export default function FaqModal({
  isOpen,
  onClose,
  onSave,
  faqToEdit,
  existingCategories = [],
}: FaqModalProps) {
  const isEditing = Boolean(faqToEdit);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("General");
  const [customCategory, setCustomCategory] = useState("");
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Combine default categories with any existing custom categories
  const allCategoryOptions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories])
  );

  useEffect(() => {
    if (faqToEdit) {
      setQuestion(faqToEdit.question || "");
      setAnswer(faqToEdit.answer || "");
      setIsActive(faqToEdit.is_active ?? true);

      const cat = faqToEdit.category || "General";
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
      setQuestion("");
      setAnswer("");
      setCategory("General");
      setIsCustomCategoryMode(false);
      setCustomCategory("");
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [faqToEdit, isOpen]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!question.trim()) {
      setErrorMsg("Question is required.");
      return;
    }

    if (!answer.trim()) {
      setErrorMsg("Answer is required.");
      return;
    }

    const finalCategory = isCustomCategoryMode
      ? customCategory.trim()
      : category.trim();

    if (!finalCategory) {
      setErrorMsg("Please specify or enter a Category.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        question: question.trim(),
        answer: answer.trim(),
        category: finalCategory,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save FAQ.");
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
              {isEditing ? "EDIT FAQ ITEM" : "CREATE NEW FAQ ITEM"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? "Edit Question" : "Add FAQ Question"}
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

          {/* Category Dropdown & Custom Category Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={isCustomCategoryMode ? "__CUSTOM__" : category}
              onChange={(e) => handleCategorySelectChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-800 outline-none"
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
                  placeholder="Type new category name (e.g. Billing & Refunds)"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-orange-50/60 border border-orange-200 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-[#f58220]"
                />
              </div>
            )}
          </div>

          {/* Question Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Question <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Can I record shows with Multicable BD?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
            />
          </div>

          {/* Answer Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Answer <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write comprehensive answer..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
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
              <span>Visible on Public FAQ Page</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update FAQ" : "Create FAQ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
