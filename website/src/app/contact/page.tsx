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
  const [smsServiceUpdates, setSmsServiceUpdates] = useState(false);
  const [smsPromotionalUpdates, setSmsPromotionalUpdates] = useState(false);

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
      sms_service_updates: smsServiceUpdates,
      sms_promotional_updates: smsPromotionalUpdates,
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
        setSmsServiceUpdates(false);
        setSmsPromotionalUpdates(false);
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
          {/* Top Heading Section matching reference design */}
          <div className="max-w-3xl mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#101e2e] tracking-tight leading-tight mb-4">
              Tell us what you are <br />
              <span className="text-[#f58220] italic font-serif">planning</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Share a few details about your streaming needs so we can understand your requirements. If you are still deciding on a package or setup, let us know what you have in mind.
            </p>
          </div>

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
                  <div className="p-6 sm:p-8 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-left space-y-2 animate-scale-up shadow-sm">
                    <h4 className="text-base sm:text-lg font-extrabold text-emerald-900">
                      Inquiry received
                    </h4>
                    <p className="text-xs sm:text-sm text-emerald-800/90 leading-relaxed font-medium">
                      Thank you for contacting Multicable BD. Your inquiry has been received. We will review your details and contact you to discuss the next steps.
                    </p>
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
                      <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                        We use your information to respond to your inquiry and discuss the services you request. Receiving text messages is optional and requires a separate choice. Read our <Link href="/privacy-policy" className="text-[#f58220] hover:underline font-semibold">Privacy Policy</Link>.
                      </p>
                    </div>

                    {/* US Policy SMS Consent Checkboxes */}
                    <div className="pt-2">
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2">
                        Text message updates (optional)
                      </h4>

                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4">
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Leave both boxes unchecked if you do not want text messages. Your inquiry will be sent either way.
                        </p>

                        {/* Checkbox 1 */}
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={smsServiceUpdates}
                            onChange={(e) => setSmsServiceUpdates(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
                          />
                          <span className="text-xs text-slate-700 leading-relaxed">
                            <strong className="text-slate-900 block mb-0.5">Customer service and support updates</strong>
                            I agree to receive text messages from Multicable BD about my inquiries, subscription status, account updates and customer support, including messages sent using automated technology. Message frequency varies with my requests. Message and data rates may apply. Reply STOP to unsubscribe or HELP for help. SMS consent is optional. See the Privacy Policy and Terms and SMS.
                          </span>
                        </label>

                        {/* Checkbox 2 */}
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={smsPromotionalUpdates}
                            onChange={(e) => setSmsPromotionalUpdates(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded text-[#f58220] focus:ring-[#f58220] border-slate-300"
                          />
                          <span className="text-xs text-slate-700 leading-relaxed">
                            <strong className="text-slate-900 block mb-0.5">Service announcements and promotions</strong>
                            I agree to receive recurring promotional text messages from Multicable BD, including service announcements, subscription offers and discounts, using automated technology. Message frequency varies. Message and data rates may apply. Consent is not a condition of purchasing services. Reply STOP to unsubscribe or HELP for help. See the Privacy Policy and Terms and SMS.
                          </span>
                        </label>

                        <div className="pt-2 border-t border-slate-200/80 flex items-center gap-2 text-[11px]">
                          <Link href="/privacy-policy" className="text-[#f58220] hover:underline font-bold">Privacy Policy</Link>
                          <span className="text-slate-300">|</span>
                          <Link href="/terms" className="text-[#f58220] hover:underline font-bold">Terms and SMS</Link>
                        </div>
                      </div>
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

            {/* Right Column: Contact Information Cards (lg:col-span-5) - Dynamic from DB */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black text-[#101e2e] tracking-tight mb-4">
                Visit or call us
              </h2>

              {/* Card 1: Company */}
              <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                    COMPANY
                  </div>
                  <div className="text-sm font-black text-slate-900 tracking-wide">
                    MULTICABLE BD
                  </div>
                </div>
              </div>

              {/* Card 2: Telephone */}
              {(contactInfo.phone_1 || contactInfo.phone_2) && (
                <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                      TELEPHONE
                    </div>
                    {contactInfo.phone_1 && (
                      <a href={`tel:${cleanPhone(contactInfo.phone_1)}`} className="block text-sm font-black text-slate-900 hover:text-[#f58220] transition-colors">
                        {contactInfo.phone_1}
                      </a>
                    )}
                    {contactInfo.phone_2 && (
                      <a href={`tel:${cleanPhone(contactInfo.phone_2)}`} className="block text-sm font-black text-slate-900 hover:text-[#f58220] transition-colors mt-0.5">
                        {contactInfo.phone_2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Card 3: Email */}
              {(contactInfo.email_1 || contactInfo.email_2) && (
                <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                      EMAIL
                    </div>
                    {contactInfo.email_1 && (
                      <a href={`mailto:${contactInfo.email_1}`} className="block text-sm font-black text-slate-900 hover:text-[#f58220] transition-colors">
                        {contactInfo.email_1}
                      </a>
                    )}
                    {contactInfo.email_2 && (
                      <a href={`mailto:${contactInfo.email_2}`} className="block text-sm font-black text-slate-900 hover:text-[#f58220] transition-colors mt-0.5">
                        {contactInfo.email_2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Card 4: Office */}
              {contactInfo.address && (
                <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                      OFFICE
                    </div>
                    <div className="text-sm font-black text-slate-900 leading-snug">
                      {contactInfo.address}
                    </div>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(contactInfo.address)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#f58220] hover:underline inline-block mt-1.5"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              )}

              {/* Card 5: Meetings */}
              <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                    MEETINGS
                  </div>
                  <div className="text-xs font-bold text-slate-700 leading-relaxed">
                    By appointment. Please contact us to arrange a meeting.
                  </div>
                </div>
              </div>

              {/* Card 6: Website */}
              <div className="rounded-2xl bg-white shadow-md border border-slate-200/80 p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#f58220] flex items-center justify-center shrink-0 border border-orange-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-slate-400 tracking-[0.16em] uppercase mb-1">
                    WEBSITE
                  </div>
                  <a href="https://multicablebd.com" target="_blank" rel="noreferrer" className="text-sm font-black text-slate-900 hover:text-[#f58220] transition-colors">
                    multicablebd.com
                  </a>
                </div>
              </div>

              {/* What happens next Section */}
              <div className="mt-8 pt-6 border-t border-slate-200/80 space-y-6">
                <h3 className="text-xl sm:text-2xl font-black text-[#101e2e] tracking-tight">
                  What happens next
                </h3>

                <div className="space-y-5">
                  {/* Step 1 */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f58220] to-[#ea580c] text-white font-black italic text-base flex items-center justify-center shrink-0 shadow-md">
                      1
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm mb-1">
                        We review your details
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Your inquiry is read by our team, not an automated system.
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f58220] to-[#ea580c] text-white font-black italic text-base flex items-center justify-center shrink-0 shadow-md">
                      2
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm mb-1">
                        We contact you
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        We discuss your streaming requirements, devices and the support you need.
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f58220] to-[#ea580c] text-white font-black italic text-base flex items-center justify-center shrink-0 shadow-md">
                      3
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm mb-1">
                        You receive a proposal
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        A detailed service plan sets out subscription packages, features and pricing.
                      </p>
                    </div>
                  </div>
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
