"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import DevicesSection from "@/components/DevicesSection";
import FaqSection from "@/components/FaqSection";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import {
  fetchAboutPageContent,
  AboutPageContentSettings,
  INITIAL_MOCK_ABOUT_CONTENT,
} from "@/utils/adminApi";

interface StatItem {
  label: string;
  value: string;
  icon: string;
}

interface PillarItem {
  icon: string;
  title: string;
  description: string;
}

interface TestimonialItem {
  quote: string;
  name: string;
  location: string;
  avatar: string;
  rating: number;
}

export default function AboutPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [content, setContent] = useState<AboutPageContentSettings>(INITIAL_MOCK_ABOUT_CONTENT);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadAboutData = async () => {
      const data = await fetchAboutPageContent();
      if (data) setContent(data);
    };
    loadAboutData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Parse JSON helper with safe fallback
  const parseJsonSafe = <T,>(jsonStr: string, fallback: T): T => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as T;
    } catch {}
    return fallback;
  };

  const features: string[] = parseJsonSafe(
    content.story_features_json,
    ["250+ Live Channels", "Multi-Device Sync", "4K Ultra HD Streaming", "7-Day Catch-up DVR", "Zero Contracts & Hidden Fees", "24/7 VIP Assistance"]
  );

  const featuresCol1 = features.slice(0, Math.ceil(features.length / 2));
  const featuresCol2 = features.slice(Math.ceil(features.length / 2));

  const stats: StatItem[] = parseJsonSafe(content.stats_json, [
    { label: "HAPPY ACTIVE STREAMERS", value: "10,000+", icon: "👥" },
    { label: "PREMIUM LIVE CHANNELS", value: "250+", icon: "📺" },
    { label: "FIBRE UPTIME GUARANTEE", value: "99.9%", icon: "⚡" },
    { label: "CUSTOMER SUPPORT RATING", value: "4.9/5", icon: "⭐" },
  ]);

  const coreValues: PillarItem[] = parseJsonSafe(content.pillars_json, [
    {
      icon: "⚡",
      title: "Buffer-Free Fibre Core",
      description: "Engineered on ultra-low latency edge CDN servers to deliver seamless live sports and 4K streams with zero buffering.",
    },
    {
      icon: "💎",
      title: "Zero Hidden Fees",
      description: "Honest, transparent monthly pricing with flexible cancel-anytime freedom. What you see is exactly what you pay.",
    },
    {
      icon: "📱",
      title: "Multi-Device Sync",
      description: "Enjoy simultaneous playback across Smart TVs, Android TV, FireStick, Apple TV, iOS, and Android smartphones.",
    },
    {
      icon: "🛡️",
      title: "24/7 VIP Assistance",
      description: "Our dedicated customer experience team is available round-the-clock via phone, live email, and instant WhatsApp support.",
    },
  ]);

  const testimonials: TestimonialItem[] = parseJsonSafe(content.testimonials_json, [
    {
      quote: "Multicable BD has completely changed our family TV routine! Switching from cable saved us over $100 every month, and the 4K picture clarity during live Bengali sports matches is unbelievable.",
      name: "Tariqul Islam",
      location: "New York, USA",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
    {
      quote: "The channel availability is insane—over 250 channels with zero buffering! The setup took less than 2 minutes on my FireStick, and their support team is extremely helpful.",
      name: "Sultana Razia",
      location: "London, UK",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
    {
      quote: "Having 4 simultaneous logins on the Family Platinum plan means my kids watch cartoons while I catch live news in HD. Best streaming service on the market!",
      name: "Mahmud Hasan",
      location: "Dhaka, Bangladesh",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
    },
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
            alt="About Us Banner Background"
            fill
            priority
            unoptimized
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            {content.hero_title || "About Us"}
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
            <span className="text-[#f58220]">About Us</span>
          </div>
        </div>
      </section>

      {/* Section 1: "We Listen & Work Together for a Great Experience" */}
      <section className="py-20 lg:py-24 bg-white text-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Overlapping Photos Composition */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-[420px]">
                {/* Main Photo 1 */}
                <div className="relative aspect-[3/4] w-4/5 rounded-3xl overflow-hidden shadow-2xl bg-slate-100">
                  <Image
                    src={content.story_image_1 || "/images/about-experience.png"}
                    alt="Story Experience Photo 1"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>

                {/* Overlapping Photo 2 */}
                <div className="absolute -bottom-10 -right-2 sm:right-0 w-3/4 aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                  <Image
                    src={content.story_image_2 || "/images/blog-couple.png"}
                    alt="Story Experience Photo 2"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Content */}
            <div className="lg:col-span-7">
              <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
                {content.story_badge || "ABOUT US"}
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] leading-tight tracking-tight mb-5">
                {content.story_title || "We Listen & Work Together for a Great Experience"}
              </h2>

              {content.story_p1 && (
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  {content.story_p1}
                </p>
              )}

              {/* Checklist Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6 mb-6">
                <div className="space-y-3">
                  {featuresCol1.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#f58220] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={3}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                      <span className="text-sm font-bold text-slate-800">{item}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {featuresCol2.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#f58220] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={3}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                      <span className="text-sm font-bold text-slate-800">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {content.story_p2 && (
                <p className="text-slate-600 text-sm leading-relaxed mb-8">
                  {content.story_p2}
                </p>
              )}

              {/* Subscription Strip Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#f8fafc] border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <Link
                  href="/packages"
                  className="px-6 py-3 rounded-xl bg-[#f58220] hover:bg-[#e07113] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all transform active:scale-95"
                >
                  Discover Packages →
                </Link>

                <div className="text-right">
                  <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.16em] uppercase">
                    SUBSCRIBE &amp; ENJOY
                  </div>
                  <div className="text-base sm:text-lg font-black text-slate-900">
                    {content.story_price_label || "From $39.99 / month"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: COMPANY ACHIEVEMENTS COUNTER BAR */}
      <section className="py-12 bg-[#0c1826] text-white border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col items-center justify-center space-y-2 hover:bg-white/10 transition-colors"
              >
                <span className="text-2xl mb-1">{s.icon}</span>
                <span className="text-3xl sm:text-4xl font-black text-[#f58220]">
                  {s.value}
                </span>
                <span className="text-[10px] sm:text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: CORE COMPANY VALUES GRID */}
      <section className="py-20 lg:py-24 bg-[#f8fafc] text-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase block">
              {content.pillars_badge || "OUR PILLARS"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#101e2e] tracking-tight">
              {content.pillars_title || "Built On Quality & Trust"}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
              {content.pillars_subtitle || "Discover the core technology and customer-first values that power Multicable BD."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {coreValues.map((v, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center text-2xl shadow-inner border border-orange-100">
                    {v.icon}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#101e2e]">{v.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: VIDEO ON DEMAND BANNER */}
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
                  <svg
                    className="w-4 h-4 fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                </Link>
              </div>

              {/* Right Side Circular Play Button */}
              <div className="shrink-0 pt-4 lg:pt-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-white/30 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md shadow-2xl transition-all transform hover:scale-110 cursor-pointer">
                  <svg
                    className="w-8 h-8 sm:w-10 sm:h-10 fill-current translate-x-0.5"
                    viewBox="0 0 20 20"
                  >
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11v11.78a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CUSTOMER TESTIMONIALS */}
      <section className="py-20 lg:py-24 bg-white text-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase block">
              SUBSCRIBER FEEDBACK
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#101e2e] tracking-tight">
              What Our Viewers Say
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
              Read real subscriber reviews from satisfied Multicable BD viewers worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-[#fcfdfe] border border-slate-200/80 shadow-md flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <span key={i} className="text-base">★</span>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                  <div className="w-11 h-11 rounded-full overflow-hidden relative border-2 border-[#f58220] shrink-0">
                    <Image
                      src={t.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"}
                      alt={t.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">{t.name}</h4>
                    <span className="text-[11px] font-bold text-slate-400 block">{t.location}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: WATCH ON TOP DEVICES */}
      <DevicesSection />

      {/* SECTION 7: ORANGE CTA BANNER */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-r from-[#f58220] via-[#f78f33] to-[#f58220] p-8 sm:p-12 lg:p-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-orange-500/20">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white max-w-2xl leading-tight tracking-tight text-center md:text-left">
              Get 7 days free admittance to limitless films and Programs
            </h2>

            <Link
              href="/packages"
              className="shrink-0 px-8 py-4 rounded-xl bg-[#232f3e] hover:bg-[#182330] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-xl transition-all transform hover:-translate-y-0.5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 8: FAQ SECTION */}
      <FaqSection />

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
