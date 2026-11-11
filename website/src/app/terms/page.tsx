"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { fetchTermsClauses, fetchContactInfo, TermsClause, ContactInfoSettings, INITIAL_MOCK_TERMS_CLAUSES, INITIAL_MOCK_CONTACT_INFO } from "@/utils/adminApi";

export default function TermsPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [clauses, setClauses] = useState<TermsClause[]>(INITIAL_MOCK_TERMS_CLAUSES);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadTermsData = async () => {
      const [fetchedClauses, info] = await Promise.all([
        fetchTermsClauses(),
        fetchContactInfo(),
      ]);
      const active = fetchedClauses.filter((c) => c.is_active);
      if (active.length > 0) setClauses(active);
      if (info) setContactInfo(info);
    };

    loadTermsData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const contactEmail = contactInfo.email_1 || contactInfo.email_2 || "info@multicablebd.com";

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
            alt="Terms and Conditions Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Terms &amp; <span className="text-[#f58220] italic">Conditions</span>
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
            <span className="text-[#f58220]">Terms &amp; Conditions</span>
          </div>
        </div>
      </section>

      {/* Terms Content Section */}
      <section className="py-16 sm:py-24 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[#f58220] text-xs sm:text-sm font-extrabold tracking-[0.2em] uppercase inline-block mb-3">
              LEGAL AGREEMENT
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight">
              Multicable BD Terms &amp; Conditions
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-500 font-medium leading-relaxed">
              By accessing or using Multicable BD, you agree to the following terms and conditions.
              Please review them carefully before accessing our services.
            </p>
          </div>

          <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-12 space-y-8 text-slate-600 text-sm sm:text-base leading-relaxed">
            {clauses.map((clause, idx) => (
              <div key={`terms-clause-${clause.id}-${idx}`} className="space-y-3">
                <h3 className="text-lg sm:text-xl font-black text-[#101e2e] flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-orange-100 text-[#f58220] flex items-center justify-center text-xs font-black shrink-0">
                    {clause.section_num}
                  </span>
                  <span>{clause.title}</span>
                </h3>

                <p className="whitespace-pre-wrap">{clause.content}</p>

                {clause.is_alert && (
                  <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 sm:p-5 flex items-start gap-3.5 text-amber-900 mt-3">
                    <span className="text-xl shrink-0 mt-0.5">⚠️</span>
                    <div>
                      <h4 className="font-extrabold text-xs uppercase tracking-wider text-amber-950 mb-1">
                        Important Legal Notice
                      </h4>
                      <p className="text-xs sm:text-sm text-amber-800/90 leading-relaxed font-medium">
                        {clause.content}
                      </p>
                    </div>
                  </div>
                )}

                {idx < clauses.length - 1 && <hr className="border-slate-100 mt-6" />}
              </div>
            ))}

            {/* Contact Information */}
            <div className="pt-2 bg-slate-50 p-6 rounded-2xl border border-slate-200/80">
              <h3 className="text-lg font-black text-[#101e2e] flex items-center gap-2 mb-2">
                <span>Contact Information</span>
              </h3>
              <p className="text-sm text-slate-600 mb-3">
                If you have any questions or concerns regarding these Terms &amp; Conditions, please
                reach out to our support team:
              </p>
              <div className="flex items-center gap-2 text-sm font-bold text-[#101e2e]">
                <span>📧</span>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-[#f58220] hover:underline"
                >
                  {contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
