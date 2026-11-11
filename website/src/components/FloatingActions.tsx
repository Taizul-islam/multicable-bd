"use client";

import { useEffect, useState } from "react";

export default function FloatingActions() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      {/* Blue Chat Bubble */}
      <button
        aria-label="Open Live Chat"
        className="w-12 h-12 rounded-full bg-[#1d72f2] hover:bg-[#1560d0] text-white flex items-center justify-center shadow-lg shadow-blue-500/30 transition-all duration-200 transform hover:scale-110 active:scale-95"
      >
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z" />
        </svg>
      </button>

      {/* Orange Support Message Bubble */}
      <button
        aria-label="Contact Support"
        className="w-12 h-12 rounded-full bg-[#f58220] hover:bg-[#e07113] text-white flex items-center justify-center shadow-lg shadow-orange-500/30 transition-all duration-200 transform hover:scale-110 active:scale-95"
      >
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
        </svg>
      </button>

      {/* Orange Scroll to Top */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll to Top"
          className="w-12 h-12 rounded-full bg-[#f58220] hover:bg-[#e07113] text-white flex items-center justify-center shadow-lg shadow-orange-500/30 transition-all duration-200 transform hover:scale-110 active:scale-95 animate-fade-in"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
    </div>
  );
}
