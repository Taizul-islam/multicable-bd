"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { fetchSupportedDevices, SupportedDevice } from "@/utils/adminApi";

export default function DevicesPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [devices, setDevices] = useState<SupportedDevice[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Category Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadDevices = async () => {
      setLoading(true);
      const data = await fetchSupportedDevices();
      setDevices(data.filter((d) => d.is_active));
      setLoading(false);
    };

    loadDevices();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const categories = [
    "ALL",
    "Smart TV",
    "Streaming Stick",
    "Mobile & Tablet",
    "Desktop & Web",
  ];

  const filteredDevices = devices.filter((device) => {
    const matchesCategory =
      selectedCategory === "ALL" || device.category === selectedCategory;
    const matchesSearch =
      device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (device.description && device.description.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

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
            alt="Devices & Compatibility Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Devices &amp; Compatibility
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
            <span className="text-[#f58220]">Features</span>
          </div>
        </div>
      </section>

      {/* Main Devices Showcase Grid */}
      <section className="py-20 lg:py-28 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block">
              WATCH ON TOP DEVICES
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight">
              Enjoy Your Favorite Channels Anytime, Anywhere
            </h2>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Stream your favorite shows, movies, and live channels on over 20 popular devices,
              including Smart TVs, smartphones, tablets, and computers. Multicable BD brings entertainment
              right to your fingertips, wherever you are.
            </p>
          </div>

          {/* Filter Bar & Search Input */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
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
                placeholder="Search device name..."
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

          {/* Device Cards Grid */}
          {loading ? (
            <div className="py-12 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
              Loading supported devices...
            </div>
          ) : filteredDevices.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
              No matching supported devices found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {filteredDevices.map((device) => (
                <div
                  key={device.id}
                  className="rounded-3xl bg-white shadow-sm hover:shadow-xl border border-slate-200/80 p-8 flex flex-col items-center justify-between text-center min-h-[180px] transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer group space-y-4"
                >
                  {device.is_tbox ? (
                    <div className="px-5 py-3 rounded-xl bg-[#253244] text-white flex items-center gap-1.5 shadow my-auto">
                      <span className="text-[#00a3da] font-black text-sm tracking-wider">
                        Multicable
                      </span>
                      <span className="text-xs font-black uppercase tracking-wider text-white">
                        TV
                      </span>
                    </div>
                  ) : (
                    <div className="relative w-full h-12 flex items-center justify-center my-auto">
                      {device.image_url ? (
                        <Image
                          src={device.image_url}
                          alt={device.name}
                          width={120}
                          height={48}
                          unoptimized
                          className="object-contain filter grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100 transition-all duration-300"
                        />
                      ) : (
                        <span className="text-sm font-black text-[#101e2e]">{device.name}</span>
                      )}
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-wider block">
                      {device.category}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-sm">{device.name}</h3>
                    {device.description && (
                      <p className="text-[11px] text-slate-500 leading-tight">{device.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
