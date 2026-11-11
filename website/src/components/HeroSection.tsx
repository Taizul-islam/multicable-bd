"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  fetchHeroSlides,
  fetchContactInfo,
  HeroSlide,
  ContactInfoSettings,
  INITIAL_MOCK_HERO_SLIDES,
  INITIAL_MOCK_CONTACT_INFO,
} from "@/utils/adminApi";

export default function HeroSection() {
  const [slides, setSlides] = useState<HeroSlide[]>(INITIAL_MOCK_HERO_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);

  // Load active hero slides and contact info on mount
  useEffect(() => {
    const loadHeroData = async () => {
      const [fetchedSlides, info] = await Promise.all([
        fetchHeroSlides(),
        fetchContactInfo(),
      ]);

      const activeSlides = fetchedSlides.filter((s) => s.is_active);
      if (activeSlides.length > 0) {
        setSlides(activeSlides);
      }
      if (info) {
        setContactInfo(info);
      }
    };

    loadHeroData();
  }, []);

  // Auto-play slider every 6 seconds
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const activePhone = contactInfo.phone_1 || contactInfo.phone_2;
  const cleanPhone = activePhone ? activePhone.replace(/[^0-9+]/g, "") : "";

  if (slides.length === 0) return null;

  return (
    <section className="relative w-full h-[680px] sm:h-[720px] md:h-[780px] bg-[#0c1826] text-white overflow-hidden">
      {/* Slides Stack */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={`hero-section-slide-${slide.id}-${index}`}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Background Image Container with Overlay */}
            <div className="relative w-full h-full">
              <Image
                src={slide.bg_image}
                alt={slide.headline}
                fill
                priority={index === 0}
                unoptimized
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0c1826]/95 via-[#0c1826]/80 to-transparent" />
            </div>

            {/* Slide Content Box */}
            <div className="absolute inset-0 z-20 flex items-center">
              <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl pt-16 sm:pt-20">
                  {/* Category / Badge Tag */}
                  <div className="inline-block mb-4 sm:mb-5">
                    <span className="px-3.5 py-1.5 rounded-md bg-[#f58220] text-white text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-md shadow-orange-500/20">
                      {slide.badge}
                    </span>
                  </div>

                  {/* Main Headline */}
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-black text-white leading-[1.15] tracking-tight mb-4 sm:mb-6">
                    {slide.headline}
                  </h1>

                  {/* Subtitle Description */}
                  <p className="text-sm sm:text-base md:text-lg text-white/85 leading-relaxed mb-8 max-w-xl">
                    {slide.description}
                  </p>

                  {/* Action Buttons Row */}
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    {/* Explore Packages Button */}
                    <a
                      href="#packages"
                      className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-[#f58220] hover:bg-[#e06d10] text-white font-bold text-sm sm:text-base shadow-xl shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                    >
                      Explore Our Packages
                    </a>

                    {/* Give Us A Call Widget */}
                    {activePhone ? (
                      <a
                        href={`tel:${cleanPhone}`}
                        className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-md transition-all text-left"
                      >
                        <div className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                            />
                          </svg>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-white/70 tracking-[0.16em] uppercase leading-none mb-1">
                            GIVE US A CALL
                          </div>
                          <div className="text-sm font-extrabold text-white leading-none">
                            {activePhone}
                          </div>
                        </div>
                      </a>
                    ) : (
                      <Link
                        href="/contact"
                        className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-md transition-all text-left"
                      >
                        <div className="w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-white/70 tracking-[0.16em] uppercase leading-none mb-1">
                            NEED HELP?
                          </div>
                          <div className="text-sm font-extrabold text-white leading-none">
                            Contact Us
                          </div>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Controls: Previous Arrow Button */}
      {slides.length > 1 && (
        <button
          onClick={handlePrev}
          aria-label="Previous Slide"
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 hover:bg-[#f58220] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* Navigation Controls: Next Arrow Button */}
      {slides.length > 1 && (
        <button
          onClick={handleNext}
          aria-label="Next Slide"
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 hover:bg-[#f58220] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Dot Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                currentSlide === idx ? "w-8 bg-[#f58220]" : "w-2.5 bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
