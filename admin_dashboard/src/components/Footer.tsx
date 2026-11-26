"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { fetchContactInfo, ContactInfoSettings, INITIAL_MOCK_CONTACT_INFO } from "@/utils/adminApi";

export default function Footer() {
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);

  useEffect(() => {
    const loadFooterContact = async () => {
      const info = await fetchContactInfo();
      if (info) setContactInfo(info);
    };
    loadFooterContact();
  }, []);

  const cleanPhone = (phone: string) => phone.replace(/[^0-9+]/g, "");

  return (
    <footer className="bg-[#1b2533] text-white/80 text-xs sm:text-sm border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14">
          {/* Column 1: Brand & Socials (Span 4) */}
          <div className="lg:col-span-4">
            {/* Multicable BD Brand Logo */}
            <div className="mb-5 inline-block">
              <BrandLogo isDark={true} />
            </div>

            <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed max-w-sm mb-6">
              From live channels to on-demand content, Multicable BD lets you enjoy your favorite television
              programs, movies, series and sports anytime, anywhere, on the device you love.
            </p>

            {/* Social Media Circular Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Facebook */}
              {contactInfo.facebook_url && (
                <a
                  href={contactInfo.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              )}

              {/* Twitter / X */}
              {contactInfo.twitter_url && (
                <a
                  href={contactInfo.twitter_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.936 9.936 0 0024 4.59z" />
                  </svg>
                </a>
              )}

              {/* Instagram */}
              {contactInfo.instagram_url && (
                <a
                  href={contactInfo.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              )}

              {/* YouTube */}
              {contactInfo.youtube_url && (
                <a
                  href={contactInfo.youtube_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}

              {/* Telegram */}
              {contactInfo.telegram_url && (
                <a
                  href={contactInfo.telegram_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Telegram"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.67-.54.83-1.1.52l-3.02-2.23-1.46 1.4c-.16.16-.3.3-.61.3l.21-3.05 5.56-5.02c.24-.22-.05-.34-.37-.13l-6.87 4.33-2.96-.92c-.64-.2-.65-.64.13-.95l11.57-4.46c.53-.2.99.12.89.93z" />
                  </svg>
                </a>
              )}

              {/* LinkedIn */}
              {contactInfo.linkedin_url && (
                <a
                  href={contactInfo.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-9 h-9 rounded-full bg-[#2a374a] hover:bg-[#f58220] text-white/80 hover:text-white flex items-center justify-center transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Column 2: QUICK LINKS (Span 3) */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-extrabold text-sm uppercase tracking-[0.16em]">
              QUICK LINKS
            </h4>
            <div className="w-8 h-[3px] bg-[#f58220] rounded-full mt-2 mb-5"></div>

            <ul className="space-y-3 text-xs sm:text-[13px] text-white/75 font-medium">
              <li>
                <Link href="/about" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> About Multicable BD
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Contact Support
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Subscription Packages
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Entertainment Blog
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Streaming FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: LEGAL & CONTACT (Span 3) */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-extrabold text-sm uppercase tracking-[0.16em]">
              LEGAL
            </h4>
            <div className="w-8 h-[3px] bg-[#f58220] rounded-full mt-2 mb-5"></div>

            <ul className="space-y-3 text-xs sm:text-[13px] text-white/75 font-medium mb-8">
              <li>
                <Link href="/privacy-policy" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white flex items-center gap-2 transition-colors">
                  <span className="text-[#f58220] font-bold text-sm">›</span> Terms &amp; Conditions
                </Link>
              </li>
            </ul>

            <h4 className="text-white font-extrabold text-sm uppercase tracking-[0.16em]">
              CONTACT
            </h4>
            <div className="w-8 h-[3px] bg-[#f58220] rounded-full mt-2 mb-5"></div>

            <div className="space-y-3 text-xs sm:text-[13px] text-white/75 font-medium">
              {(contactInfo.email_1 || contactInfo.email_2) && (
                <div className="flex items-start gap-2.5">
                  <svg
                    className="w-4 h-4 text-[#f58220] shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <div className="leading-tight">
                    {contactInfo.email_1 && (
                      <a href={`mailto:${contactInfo.email_1}`} className="block hover:text-white transition-colors">
                        {contactInfo.email_1}
                      </a>
                    )}
                    {contactInfo.email_2 && (
                      <a href={`mailto:${contactInfo.email_2}`} className="block hover:text-white transition-colors mt-1">
                        {contactInfo.email_2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {(contactInfo.phone_1 || contactInfo.phone_2) && (
                <div className="flex items-start gap-2.5 pt-1">
                  <svg
                    className="w-4 h-4 text-[#f58220] shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <div className="leading-tight">
                    {contactInfo.phone_1 && (
                      <a href={`tel:${cleanPhone(contactInfo.phone_1)}`} className="block hover:text-white transition-colors">
                        {contactInfo.phone_1}
                      </a>
                    )}
                    {contactInfo.phone_2 && (
                      <a href={`tel:${cleanPhone(contactInfo.phone_2)}`} className="block hover:text-white transition-colors mt-0.5">
                        {contactInfo.phone_2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {contactInfo.whatsapp_number && (
                <div className="flex items-center gap-2.5 pt-1">
                  <span className="text-[#25d366] font-bold text-sm">💬</span>
                  <a
                    href={`https://wa.me/${cleanPhone(contactInfo.whatsapp_number)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp: {contactInfo.whatsapp_number}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Column 4: GET APP (Span 2) */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-extrabold text-sm uppercase tracking-[0.16em]">
              GET APP
            </h4>
            <div className="w-8 h-[3px] bg-[#f58220] rounded-full mt-2 mb-5"></div>

            <div className="space-y-3.5">
              <a href="#" className="block transition-transform hover:scale-105">
                <Image
                  src="/images/app-store-badge.png"
                  alt="Download on the App Store"
                  width={150}
                  height={48}
                  style={{ width: "auto", height: "auto" }}
                  className="rounded-lg shadow border border-white/10"
                />
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.multicablebd.user"
                target="_blank"
                rel="noreferrer"
                className="block transition-transform hover:scale-105"
              >
                <Image
                  src="/images/google-play-badge.png"
                  alt="Get it on Google Play"
                  width={150}
                  height={48}
                  style={{ width: "auto", height: "auto" }}
                  className="rounded-lg shadow border border-white/10"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-white/10 pt-8 text-center text-xs text-white/50">
          <p>Copyright © 2026 Multicable BD. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}
