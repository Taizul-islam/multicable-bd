"use client";

import { useState, useEffect } from "react";
import { TermsClause } from "@/utils/adminApi";

interface TermsClauseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: {
    section_num: number;
    title: string;
    content: string;
    is_alert: boolean;
    order_num: number;
    is_active: boolean;
  }) => Promise<void>;
  clauseToEdit?: TermsClause | null;
}

export default function TermsClauseModal({
  isOpen,
  onClose,
  onSave,
  clauseToEdit,
}: TermsClauseModalProps) {
  const isEditing = Boolean(clauseToEdit);

  const [sectionNum, setSectionNum] = useState(1);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAlert, setIsAlert] = useState(false);
  const [orderNum, setOrderNum] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (clauseToEdit) {
      setSectionNum(clauseToEdit.section_num || 1);
      setTitle(clauseToEdit.title || "");
      setContent(clauseToEdit.content || "");
      setIsAlert(clauseToEdit.is_alert ?? false);
      setOrderNum(clauseToEdit.order_num ?? 1);
      setIsActive(clauseToEdit.is_active ?? true);
    } else {
      setSectionNum(1);
      setTitle("");
      setContent("");
      setIsAlert(false);
      setOrderNum(1);
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [clauseToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Clause Title is required.");
      return;
    }

    if (!content.trim()) {
      setErrorMsg("Clause Content text is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        section_num: Number(sectionNum) || 1,
        title: title.trim(),
        content: content.trim(),
        is_alert: isAlert,
        order_num: Number(orderNum) || 0,
        is_active: isActive,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save terms clause.");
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
              {isEditing ? "EDIT TERMS & CONDITIONS CLAUSE" : "NEW TERMS & CONDITIONS CLAUSE"}
            </span>
            <h2 className="text-xl font-black">
              {isEditing ? `Edit Clause Section #${clauseToEdit?.section_num}` : "Create Legal Terms Clause"}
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

          {/* Section Num & Order Num Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Section Number <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                required
                value={sectionNum}
                onChange={(e) => setSectionNum(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Display Order Sequence
              </label>
              <input
                type="number"
                min={0}
                value={orderNum}
                onChange={(e) => setOrderNum(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-extrabold outline-none"
              />
            </div>
          </div>

          {/* Clause Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Clause Title / Section Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Service Overview, Refund Policy"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-bold text-slate-900 outline-none"
            />
          </div>

          {/* Clause Content */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Clause Content &amp; Details <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              placeholder="Write legal clause content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] text-xs font-medium outline-none"
            />
          </div>

          {/* Alert Callout Box Toggle & Active Checkbox */}
          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isAlert}
                onChange={(e) => setIsAlert(e.target.checked)}
                className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300"
              />
              <span>Render as Highlighted Disclaimer / Alert Box ⚠️</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
              />
              <span>Published &amp; Active on Terms Page</span>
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
              {isSubmitting ? "Saving..." : isEditing ? "Update Clause" : "Create Clause"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
