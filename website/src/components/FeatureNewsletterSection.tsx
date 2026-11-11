"use client";

import { useState } from "react";
import { sendContactMessage } from "@/utils/adminApi";

export default function FeatureNewsletterSection() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setIsSubmitting(true);
    const res = await sendContactMessage({
      name: "Newsletter Subscriber",
      email: cleanEmail,
      subject: "Newsletter Subscription",
      message: "Subscribed to newsletter updates from the homepage.",
    });

    setIsSubmitting(false);

    if (res.success) {
      setSubscribed(true);
      setEmail("");
    } else {
      setErrorMsg(res.detail || "Subscription failed. Please try again.");
    }
  };

  const featureItems = [
    {
      icon: (
        <svg className="w-6 h-6 text-[#f58220]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
        </svg>
      ),
      title: "Cut the Cable",
      subtitle: "Go 100% Online.",
    },
    {
      icon: (
        <svg className="w-6 h-6 text-[#f58220]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: "Trusted by 100K+",
      subtitle: "Viewers Worldwide.",
    },
    {
      icon: (
        <svg className="w-6 h-6 text-[#f58220]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      ),
      title: "Dedicated Bengali",
      subtitle: "Support Team.",
    },
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-[#fbfcfd]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Part A: 3-Column Credibility Bar */}
        <div className="rounded-3xl bg-[#212c3d] p-7 sm:p-9 shadow-xl border border-white/5 mb-10 sm:mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {featureItems.map((item, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center text-center ${
                  idx > 0 ? "pt-6 md:pt-0 md:pl-8" : ""
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-[#2e3b4e] flex items-center justify-center mb-3.5 shadow-inner">
                  {item.icon}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-medium">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Part B: Vibrant Orange Newsletter Banner */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#f56e10] via-[#f77b1e] to-[#f97316] p-8 sm:p-12 lg:p-14 text-white overflow-hidden shadow-2xl">
          {/* Subtle background dots effect */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, #ffffff 1.5px, transparent 1.5px)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/20 border border-white/25 text-white text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-sm mb-4">
                STAY CONNECTED
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4">
                Never Miss an Update
              </h2>

              <p className="text-white/90 text-sm sm:text-base leading-relaxed max-w-lg">
                Join our community to receive the latest updates, exclusive offers, and expert
                insights directly in your inbox.
              </p>
            </div>

            {/* Right Card / Form */}
            <div className="lg:col-span-5">
              <div className="bg-white/15 backdrop-blur-md rounded-2xl p-6 sm:p-7 border border-white/25 shadow-2xl">
                {subscribed ? (
                  <div className="text-center py-4 animate-scale-up">
                    <div className="w-12 h-12 rounded-full bg-white text-[#f56e10] flex items-center justify-center mx-auto mb-3 shadow">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="text-base font-extrabold text-white mb-1">Thank you for subscribing!</div>
                    <div className="text-xs text-white/90 font-medium">You&apos;ll be the first to receive our latest offers &amp; updates.</div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-red-900/60 border border-red-300 text-white text-xs font-bold">
                        {errorMsg}
                      </div>
                    )}

                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/70">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-black/10 border border-white/35 text-white placeholder-white/75 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#f56e10] font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-[#f56e10] border-t-transparent rounded-full animate-spin" />
                          <span>SUBSCRIBING...</span>
                        </>
                      ) : (
                        <>
                          <span>SUBSCRIBE NOW</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-white/80 uppercase tracking-widest pt-1">
                      <svg className="w-3.5 h-3.5 text-white/90" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>NO SPAM. UNSUBSCRIBE ANYTIME.</span>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
