"use client";

import { useState, useEffect } from "react";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PricingSection from "@/components/PricingSection";
import DevicesSection from "@/components/DevicesSection";
import AboutSection from "@/components/AboutSection";
import VodChannelsSection from "@/components/VodChannelsSection";
import WhoWeAreSection from "@/components/WhoWeAreSection";
import LimitlessSection from "@/components/LimitlessSection";
import FeatureNewsletterSection from "@/components/FeatureNewsletterSection";
import BlogSection from "@/components/BlogSection";
import FaqSection from "@/components/FaqSection";
import CtaBannerSection from "@/components/CtaBannerSection";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";

export default function Home() {
  const [cartCount, setCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAddToCart = () => {
    setCartCount((prev) => prev + 1);
  };

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* 1. Header Area: Notification TopBar & Main Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300">
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isScrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100"
          }`}
        >
          <TopBar />
        </div>
        <Navbar cartCount={cartCount} isScrolled={isScrolled} />
      </header>

      {/* 2. Hero Section */}
      <HeroSection />

      {/* 3. Subscription Packages Section */}
      <PricingSection onAddToCart={handleAddToCart} />

      {/* 4. Watch on Top Devices Section */}
      <DevicesSection />

      {/* 5. About Us Section */}
      <AboutSection />

      {/* 6. Video on Demand & Best Channels Showcase */}
      <VodChannelsSection />

      {/* 7. Who We Are Section */}
      <WhoWeAreSection />

      {/* 9. Credibility Bar & Newsletter Banner */}
      <FeatureNewsletterSection />

      {/* 10. Our News & Blog Section */}
      <BlogSection />

      {/* 12. Call To Action Banner */}
      <CtaBannerSection />

      {/* 11. FAQ Section with Interactive Accordions */}
      <FaqSection />

      {/* 8. Limitless Entertainment (Premium Connectivity) Section */}
      <LimitlessSection />

      {/* 13. Updated Site Footer */}
      <Footer />

      {/* 14. Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
