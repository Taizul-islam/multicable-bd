"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { fetchFaqs, FaqItem } from "@/utils/adminApi";

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 1,
    question: "What is Multicable BD?",
    answer:
      "Multicable BD is a premium digital streaming and IPTV service providing over 200+ high-definition Bengali and international live TV channels, on-demand movies, dramas, and sports directly to your screens worldwide.",
    category: "General",
    order_num: 1,
    is_active: true,
  },
  {
    id: 2,
    question: "How many channels are included?",
    answer:
      "You get access to over 200+ live Bengali channels, news networks, sports channels, kids entertainment, and popular international channels with crystal-clear 4K and HD quality.",
    category: "General",
    order_num: 2,
    is_active: true,
  },
  {
    id: 3,
    question: "Can I watch on multiple devices?",
    answer:
      "Yes! Depending on your chosen subscription plan (One, Two, or Three devices), you can stream simultaneously across Smart TVs, Android TV, Amazon Firestick, Apple TV, iPhones, iPads, and computers.",
    category: "General",
    order_num: 3,
    is_active: true,
  },
  {
    id: 4,
    question: "Is there a contract?",
    answer:
      "No contracts and no hidden fees! All Multicable BD subscription plans are flexible with a cancel-anytime policy. You only pay for the duration you choose.",
    category: "General",
    order_num: 4,
    is_active: true,
  },
  {
    id: 5,
    question: "Can I record shows?",
    answer:
      "Yes, Multicable BD includes a 7-day DVR and catch-up TV feature allowing you to record and replay your favorite shows, dramas, and sports matches whenever you want.",
    category: "General",
    order_num: 5,
    is_active: true,
  },
];

export default function FaqSection() {
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [supportImage, setSupportImage] = useState("/images/who-we-are-family.png");

  useEffect(() => {
    const loadFaqsData = async () => {
      const data = await fetchFaqs();
      const active = data.filter((f) => f.is_active);
      if (active.length > 0) {
        setFaqs(active);
      }
    };
    loadFaqsData();
  }, []);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 lg:py-28 bg-white text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading, Support Card & Paragraph */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
                ASK A QUESTION
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] leading-tight tracking-tight">
                Have any questions about Multicable BD TV?
              </h2>
            </div>

            {/* High Quality Real Customer Support Image Card */}
            <div className="relative w-full aspect-[16/10] max-w-[400px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-slate-900 group">
              <Image
                src={supportImage}
                alt="24/7 Live Support"
                fill
                priority
                unoptimized
                onError={() => setSupportImage("/images/about-experience.png")}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1826]/90 via-[#0c1826]/30 to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-[#0c1826]/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#f58220] to-[#ea580c] text-white flex items-center justify-center font-extrabold text-lg shadow-md shrink-0">
                    🎧
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block">
                      24/7 VIP SUPPORT
                    </span>
                    <span className="font-extrabold text-xs text-white">
                      Instant Live Help Available
                    </span>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              </div>
            </div>

            {/* Explanatory Paragraph */}
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-md font-medium">
              Have questions about Multicable BD? Whether it&apos;s about live TV channels, on-demand movies,
              device compatibility, or subscriptions, we&apos;re here to help. Explore our FAQs or
              contact our support team for quick answers and guidance.
            </p>
          </div>

          {/* Right Column: Dynamic Expandable FAQ Accordion Cards */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={`faq-item-${faq.id || idx}-${idx}`}
                  onClick={() => toggleFaq(idx)}
                  className={`rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                    isOpen
                      ? "border-orange-200 bg-orange-50/20 shadow-md"
                      : "border-slate-200/80 bg-white hover:border-slate-300 shadow-sm"
                  }`}
                >
                  <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                    <h3 className="text-sm sm:text-base font-bold text-[#101e2e] tracking-tight">
                      {faq.question}
                    </h3>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? "bg-[#f58220] text-white rotate-180"
                          : "bg-orange-50 text-[#f58220] border border-orange-200/60"
                      }`}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7 7" />
                      </svg>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in whitespace-pre-wrap">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
