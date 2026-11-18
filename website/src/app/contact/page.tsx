"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { getCurrentUser } from "@/utils/googleAuth";
import { sendContactMessage, fetchContactInfo, ContactInfoSettings, INITIAL_MOCK_CONTACT_INFO } from "@/utils/adminApi";

export default function ContactPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const activeUser = getCurrentUser();
    if (activeUser) {
      setFormData((prev) => ({
        ...prev,
        fullName: activeUser.name || prev.fullName,
        email: activeUser.email || prev.email,
      }));
    }

    const loadContactInfoData = async () => {
      const info = await fetchContactInfo();
      if (info) setContactInfo(info);
    };

    loadContactInfoData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const res = await sendContactMessage({
      name: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      message: formData.message,
    });

    setIsSubmitting(false);

    if (res.success) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({
          fullName: "",
          email: "",
          subject: "",
          phone: "",
          message: "",
        });
      }, 5000);
    } else {
      setErrorMsg(res.detail || "Failed to send message. Please try again.");
    }
  };

  const cleanPhone = (phone: string) => phone.replace(/[^0-9+]/g, "");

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
            alt="Contact Us Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Contact Us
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
            <span className="text-[#f58220]">Contact Us</span>
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-20 lg:py-28 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Contact Form Card (lg:col-span-7) */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-8 sm:p-10">
                <span className="text-[#f58220] text-xs font-bold tracking-[0.2em] uppercase mb-2 block">
                  QUICK CONTACT
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-[#101e2e] tracking-tight mb-3">
                  Interested in discussing?
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm mb-8 leading-relaxed">
                  Please feel free to get in touch with us using the contact form below. We&apos;d
                  love to hear from you.
                </p>

                {submitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-sm space-y-1 animate-scale-up">
                    <div className="text-2xl font-black text-emerald-600 mb-1">✓ Message Sent!</div>
                    <div>Thank you for contacting Multicable BD. Our support team will respond shortly.</div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-600">
                        {errorMsg}
                      </div>
                    )}

                    {/* Row 1 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          required
                          placeholder="Name"
                          value={formData.fullName}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200/80 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          required
                          placeholder="Email Address"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200/80 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                        />
                      </div>
                    </div>

                    {/* Row 2 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="subject"
                          required
                          placeholder="Subject"
                          value={formData.subject}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200/80 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Phone Number
                        </label>
                        <input
                          type="text"
                          name="phone"
                          placeholder="Phone (Optional)"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200/80 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                        />
                      </div>
                    </div>

                    {/* Row 3: Message */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Message <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="message"
                        required
                        rows={5}
                        placeholder="Write your message here"
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 rounded-xl bg-white border border-[#f58220] focus:ring-2 focus:ring-[#f58220] outline-none text-sm text-slate-800 transition-all font-medium"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-sm tracking-wider uppercase shadow-lg shadow-orange-500/25 transition-all transform active:scale-98 cursor-pointer disabled:opacity-70"
                    >
                      {isSubmitting ? "SENDING MESSAGE..." : "SEND MESSAGE"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column: Contact Information (lg:col-span-5) */}
            <div className="lg:col-span-5">
              <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
                CONTACT WITH US
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] leading-tight tracking-tight mb-6">
                Ready to get in touch with Multicable BD
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8">
                We&apos;re here to help you with anything you need. Feel free to reach out—our
                team is ready to assist you. Get in touch today and let&apos;s move forward together.
              </p>

              {/* Contact Cards */}
              <div className="space-y-6 mb-10">
                {/* Email Item */}
                {(contactInfo.email_1 || contactInfo.email_2) && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-[#f58220] flex items-center justify-center shrink-0">
                      <svg
                        className="w-5 h-5"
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
                    </div>
                    <div>
                      <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.16em] uppercase mb-1">
                        WRITE EMAIL
                      </div>
                      {contactInfo.email_1 && (
                        <a
                          href={`mailto:${contactInfo.email_1}`}
                          className="block text-sm sm:text-base font-bold text-[#101e2e] hover:text-[#f58220] transition-colors"
                        >
                          {contactInfo.email_1}
                        </a>
                      )}
                      {contactInfo.email_2 && (
                        <a
                          href={`mailto:${contactInfo.email_2}`}
                          className="block text-sm sm:text-base font-bold text-[#101e2e] hover:text-[#f58220] transition-colors mt-0.5"
                        >
                          {contactInfo.email_2}
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Phone Item */}
                {(contactInfo.phone_1 || contactInfo.phone_2) && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-[#f58220] flex items-center justify-center shrink-0">
                      <svg
                        className="w-5 h-5"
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
                    </div>
                    <div>
                      <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.16em] uppercase mb-1">
                        HAVE ANY QUESTIONS?
                      </div>
                      {contactInfo.phone_1 && (
                        <a
                          href={`tel:${cleanPhone(contactInfo.phone_1)}`}
                          className="block text-sm sm:text-base font-bold text-[#101e2e] hover:text-[#f58220] transition-colors"
                        >
                          {contactInfo.phone_1}
                        </a>
                      )}
                      {contactInfo.phone_2 && (
                        <a
                          href={`tel:${cleanPhone(contactInfo.phone_2)}`}
                          className="block text-sm sm:text-base font-bold text-[#101e2e] hover:text-[#f58220] transition-colors mt-0.5"
                        >
                          {contactInfo.phone_2}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Social Media Row */}
              <div>
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.16em] uppercase mb-3 block">
                  SOCIAL MEDIA
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {contactInfo.facebook_url && (
                    <a
                      href={contactInfo.facebook_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Facebook"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>
                  )}

                  {contactInfo.twitter_url && (
                    <a
                      href={contactInfo.twitter_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Twitter"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.936 9.936 0 0024 4.59z" />
                      </svg>
                    </a>
                  )}

                  {contactInfo.instagram_url && (
                    <a
                      href={contactInfo.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Instagram"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </a>
                  )}

                  {contactInfo.youtube_url && (
                    <a
                      href={contactInfo.youtube_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="YouTube"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    </a>
                  )}

                  {contactInfo.telegram_url && (
                    <a
                      href={contactInfo.telegram_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Telegram"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.16l-1.97 9.28c-.15.67-.54.83-1.1.52l-3.02-2.23-1.46 1.4c-.16.16-.3.3-.61.3l.21-3.05 5.56-5.02c.24-.22-.05-.34-.37-.13l-6.87 4.33-2.96-.92c-.64-.2-.65-.64.13-.95l11.57-4.46c.53-.2.99.12.89.93z" />
                      </svg>
                    </a>
                  )}

                  {contactInfo.linkedin_url && (
                    <a
                      href={contactInfo.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="w-10 h-10 rounded-full bg-white border border-slate-200/80 hover:bg-[#f58220] hover:text-white hover:border-[#f58220] text-slate-700 flex items-center justify-center transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </a>
                  )}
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
