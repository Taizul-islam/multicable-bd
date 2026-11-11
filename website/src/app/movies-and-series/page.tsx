"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import {
  fetchMoviesPageContent,
  MoviesPageContentSettings,
  INITIAL_MOCK_MOVIES_CONTENT,
} from "@/utils/adminApi";

interface ServiceCardItem {
  title: string;
  description: string;
}

interface FeatureItem {
  title: string;
  description: string;
}

export default function MoviesAndSeriesPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [content, setContent] = useState<MoviesPageContentSettings>(INITIAL_MOCK_MOVIES_CONTENT);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadMoviesData = async () => {
      const data = await fetchMoviesPageContent();
      if (data) setContent(data);
    };

    loadMoviesData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const parseJsonSafe = <T,>(jsonStr: string, fallback: T): T => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as T;
    } catch {}
    return fallback;
  };

  const serviceCards: ServiceCardItem[] = parseJsonSafe(content.services_cards_json, [
    { title: "Movies On Demand", description: "Access thousands of blockbuster and classic movies anytime with our on-demand streaming service." },
    { title: "TV Series On Demand", description: "Binge-watch popular TV shows and complete seasons with pause, rewind, and resume features." },
    { title: "Kids & Family", description: "Safe and entertaining on-demand content for kids and the whole family to enjoy together." },
    { title: "Premium On Demand", description: "Enjoy exclusive and premium movies and series in HD and 4K quality whenever you want." },
  ]);

  const facilityFeatures: FeatureItem[] = parseJsonSafe(content.facility_features_json, [
    { title: "Unlimited On-Demand Library", description: "Access a massive collection of movies and TV series, including new releases and all-time favorites, available anytime." },
    { title: "Full Playback Control", description: "Pause, rewind, fast-forward, or resume watching from where you left off — total control over your viewing experience." },
    { title: "Cinema-Quality Viewing", description: "Experience movies and series in Full HD and 4K quality for an immersive, theater-like experience at home." },
  ]);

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
            src={content.hero_bg_image || "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"}
            alt="Movies and Series Banner Background"
            fill
            priority
            unoptimized
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            {content.hero_title || "Movies & Series"}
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
            <span className="text-[#f58220]">Movies &amp; Series</span>
          </div>
        </div>
      </section>

      {/* Section 1: "Movies & Series On Demand" Services Grid */}
      <section className="py-20 lg:py-28 bg-[#f8fafc] text-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase block mb-3">
              {content.services_badge || "OUR SERVICES"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight">
              {content.services_title || "Movies & Series On Demand"}
            </h2>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto items-stretch">
            {serviceCards.map((sc, idx) => {
              const isDark = idx % 2 === 1;
              return (
                <div
                  key={idx}
                  className={`rounded-3xl p-8 flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 ${
                    isDark
                      ? "bg-[#2b384c] border border-slate-700/50 shadow-2xl shadow-slate-900/20 text-white"
                      : "bg-white border border-slate-200/80 shadow-md text-slate-800 hover:shadow-2xl"
                  }`}
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
                        isDark ? "bg-white/10 text-[#f58220]" : "bg-orange-100/70 text-[#f58220]"
                      }`}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" />
                      </svg>
                    </div>
                    <h3 className={`text-lg font-extrabold mb-3 ${isDark ? "text-white" : "text-[#101e2e]"}`}>
                      {sc.title}
                    </h3>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? "text-white/80" : "text-slate-500"}`}>
                      {sc.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: "The Best On-Demand Experience for Movies & Series" */}
      <section className="py-20 lg:py-28 bg-white text-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Heading, Subtitle & Feature Bullets */}
            <div className="lg:col-span-6">
              <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase block mb-3">
                {content.facility_badge || "OUR FACILITY"}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] leading-tight tracking-tight mb-5">
                {content.facility_title || "The Best On-Demand Experience for Movies & Series"}
              </h2>
              {content.facility_description && (
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8">
                  {content.facility_description}
                </p>
              )}

              {/* Feature Items */}
              <div className="space-y-6">
                {facilityFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-orange-100/70 text-[#f58220] flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#101e2e] mb-1">
                        {feat.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Photo with Price Badge */}
            <div className="lg:col-span-6 relative flex justify-center">
              <div className="relative w-full max-w-[480px]">
                <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-2xl bg-slate-100">
                  <Image
                    src={content.facility_image || "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80"}
                    alt="Facility Photo"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>

                {/* Overlapping Price Badge */}
                {content.facility_price_tag && (
                  <div className="absolute -bottom-6 left-4 sm:left-8 z-20 bg-[#121c29] text-white px-6 py-4 rounded-2xl shadow-2xl border border-white/10">
                    <div className="text-2xl sm:text-3xl font-black text-white">
                      {content.facility_price_tag.split(" ")[0]}
                    </div>
                    <div className="text-[10px] font-bold text-white/70 tracking-widest uppercase mt-0.5">
                      {content.facility_price_tag.split(" ").slice(1).join(" ") || "PER MONTH"}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: "Video on Demand" Banner Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-[32px] bg-[#293545] p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl border border-white/10">
            {/* Background Image / Overlay */}
            <div className="absolute inset-0 z-0">
              <Image
                src={content.vod_bg_image || "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?auto=format&fit=crop&w=2000&q=80"}
                alt="VOD Banner Background"
                fill
                unoptimized
                className="object-cover opacity-20"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#212b38] via-[#293545]/90 to-[#1c2633]/80 z-10" />
            </div>

            <div className="relative z-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12">
              <div className="max-w-2xl">
                <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-4">
                  {content.vod_badge || "FROM THE LIBRARY"}
                </span>

                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-white leading-tight tracking-tight mb-8">
                  {content.vod_title || "Watch unlimited movies and series anytime with our Video on Demand service."}
                </h2>

                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#f58220] hover:bg-[#e06d10] text-white font-bold text-sm tracking-wider uppercase shadow-xl shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                >
                  <span>{content.vod_button_text || "Let's get started"}</span>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                </Link>
              </div>

              {/* Right Side Circular Play Button */}
              <div className="shrink-0 pt-4 lg:pt-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-white/30 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md shadow-2xl transition-all transform hover:scale-110 cursor-pointer">
                  <svg className="w-8 h-8 sm:w-10 sm:h-10 fill-current translate-x-0.5" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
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
    </main>
  );
}
