"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import LogoutModal from "@/components/LogoutModal";
import UserSidebar from "@/components/UserSidebar";

export default function PaymentHistoryPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
            alt="Payment History Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Payment <span className="text-[#f58220] italic">History</span>
          </h1>

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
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
            <span className="text-[#f58220]">Transactions</span>
          </div>
        </div>
      </section>

      {/* Main Payment History Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Profile Navigation Sidebar */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <UserSidebar
                activeItem="payment-history"
                onLogoutClick={() => setIsLogoutModalOpen(true)}
              />
            </div>

            {/* Right Column: Transactions Card */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden">
                {/* Header */}
                <div className="p-6 sm:p-8 flex items-center gap-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-2xl bg-orange-100/70 text-[#f58220] flex items-center justify-center shrink-0 shadow-sm">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#101e2e]">
                      Recent Transactions
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      View receipt or retry failed and rejected orders
                    </p>
                  </div>
                </div>

                {/* Table Header Bar */}
                <div className="bg-slate-50/80 border-b border-slate-200/80 px-6 sm:px-8 py-4 text-[11px] font-black text-slate-400 uppercase tracking-wider grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-1">#</div>
                  <div className="col-span-4">INVOICE &amp; PACKAGE</div>
                  <div className="col-span-2">AMOUNT</div>
                  <div className="col-span-2">DATE</div>
                  <div className="col-span-2">STATUS &amp; REASON</div>
                  <div className="col-span-1 text-right">ACTIONS</div>
                </div>

                {/* Table Body Empty State */}
                <div className="p-16 text-center text-slate-400 font-medium text-xs sm:text-sm flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-300 flex items-center justify-center mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span>No payment records found.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </main>
  );
}
