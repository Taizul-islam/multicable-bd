"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import LimitlessSection from "@/components/LimitlessSection";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import {
  fetchFaqs,
  fetchContactInfo,
  FaqItem,
  ContactInfoSettings,
  INITIAL_MOCK_CONTACT_INFO,
} from "@/utils/adminApi";

export default function FaqPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Search and Category Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadData = async () => {
      setLoading(true);
      const [data, info] = await Promise.all([
        fetchFaqs(),
        fetchContactInfo(),
      ]);
      setFaqs(data.filter((f) => f.is_active));
      if (info) setContactInfo(info);
      setLoading(false);
    };

    loadData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    "ALL",
    "General",
    "Packages & Billing",
    "Streaming & Quality",
    "Devices & Setup",
  ];

  const filteredFaqs = faqs.filter((f) => {
    const matchesCategory =
      selectedCategory === "ALL" || f.category === selectedCategory;
    const matchesSearch =
      f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* Dynamic Header */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300">
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isScrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100"
          }`}
        >
          <TopBar />
        </div>
        <Navbar cartCount={0} isScrolled={isScrolled} />
      </header>

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-[#0c1826] pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"
            alt="FAQ Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Packages FAQs
          </h1>

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <svg
              className="w-3.5 h-3.5 text-[#f58220]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5l7 7-7 7"
              />
            </svg>
            <span className="text-[#f58220]">FAQ</span>
          </div>
        </div>
      </section>

      {/* Main FAQ & Sidebar Section */}
      <section className="py-20 lg:py-28 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: FAQ Accordions */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase block mb-3">
                  GOT QUESTIONS?
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight mb-3">
                  Frequently Asked Questions
                </h2>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed mb-6">
                  Find quick answers to common questions about our Multicable BD packages, streaming capabilities,
                  and payment options.
                </p>
              </div>

              {/* Category Filter Pills & Search Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setOpenIndex(0);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-[#f58220] text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-60 shrink-0">
                  <input
                    type="text"
                    placeholder="Search FAQ keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-[#f58220]"
                  />
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              {/* Accordion Cards */}
              {loading ? (
                <div className="py-12 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                  Loading FAQ questions...
                </div>
              ) : filteredFaqs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                  No matching FAQ questions found.
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  {filteredFaqs.map((faq, idx) => {
                    const isOpen = openIndex === idx;
                    return (
                      <div
                        key={faq.id}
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
                                ? "bg-orange-100 text-[#f58220]"
                                : "bg-orange-50 text-[#f58220]"
                            }`}
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.5}
                              viewBox="0 0 24 24"
                            >
                              {isOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" />
                              ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
                              )}
                            </svg>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Sidebar Cards */}
            <div className="lg:col-span-4 space-y-6">
              {/* WhatsApp Support Card */}
              <div className="rounded-3xl bg-[#202c3d] p-8 text-white relative overflow-hidden shadow-xl border border-white/10">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-[#f58220] uppercase">
                    24/7 SUPPORT
                  </span>
                  <div className="w-12 h-12 rounded-full bg-[#25d366] text-white flex items-center justify-center shadow-lg">
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                    </svg>
                  </div>
                </div>

                <h3 className="text-xl font-extrabold text-white mb-6 leading-snug">
                  Unlimited Live TV Movies &amp; Series Streaming
                </h3>

                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
                  <div className="text-[10px] font-bold text-white/70 tracking-widest uppercase mb-1">
                    CALL OR WHATSAPP
                  </div>
                  {contactInfo.phone_1 || contactInfo.phone_2 || contactInfo.whatsapp_number ? (
                    <a
                      href={`tel:${(contactInfo.phone_1 || contactInfo.phone_2 || contactInfo.whatsapp_number).replace(/[^0-9+]/g, "")}`}
                      className="text-lg font-black text-white hover:text-[#f58220] transition-colors"
                    >
                      {contactInfo.phone_1 || contactInfo.phone_2 || contactInfo.whatsapp_number}
                    </a>
                  ) : (
                    <Link
                      href="/contact"
                      className="text-sm font-black text-white hover:text-[#f58220] transition-colors"
                    >
                      Contact Support
                    </Link>
                  )}
                </div>
              </div>

              {/* Download App Card */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 text-slate-800">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden mb-5 shadow-sm bg-slate-100">
                  <Image
                    src="/images/who-we-are-family.png"
                    alt="Download Multicable BD App"
                    fill
                    className="object-cover"
                  />
                </div>

                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-5">
                  Download our app to enjoy faster access, exclusive features, and a smooth
                  entertainment experience on your mobile device. Watch movies, TV shows, and live
                  content anytime, anywhere with just a tap.
                </p>

                <a
                  href="/packages"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-md transition-all flex items-center justify-center gap-2 transform active:scale-95"
                >
                  <span>Download Now</span>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Limitless Entertainment Section */}
      <LimitlessSection />

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
