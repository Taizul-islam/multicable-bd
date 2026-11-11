"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import LimitlessSection from "@/components/LimitlessSection";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { fetchAppReleases, AppRelease } from "@/utils/adminApi";

export default function DownloadAppPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [apps, setApps] = useState<AppRelease[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeGuideTab, setActiveGuideTab] = useState<"firestick" | "android" | "smarttv">("firestick");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadAppReleases = async () => {
      setLoading(true);
      const data = await fetchAppReleases();
      setApps(data.filter((a) => a.is_active));
      setLoading(false);
    };

    loadAppReleases();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCopyDownloaderCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const firestickApp = apps.find((a) => a.downloader_code) || apps[0];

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
            alt="Download App Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Download Our App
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
            <span className="text-[#f58220]">Download App</span>
          </div>
        </div>
      </section>

      {/* Main Download Showcase Section */}
      <section className="py-16 sm:py-24 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Top Featured Download Hero Card */}
          <div className="rounded-3xl bg-[#0c1826] border border-white/10 shadow-2xl p-8 sm:p-12 relative overflow-hidden text-white flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#f58220]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-xl relative z-10 space-y-4">
              <span className="px-3.5 py-1 rounded-full bg-[#f58220]/20 border border-[#f58220]/40 text-[#f58220] text-xs font-black uppercase tracking-widest inline-block">
                OFFICIAL MULTICABLE APP RELEASE
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                Stream 250+ Live Channels On All Devices
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Download the official Multicable BD application for Android TV, FireStick, Apple TV, iOS, Samsung, and LG Smart TVs.
              </p>

              {/* FireStick Downloader Code Box */}
              {firestickApp?.downloader_code && (
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>🔥 FIRESTICK DOWNLOADER APP CODE:</span>
                    <span className="bg-[#f58220] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      1-CLICK CODE
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-black/40 p-3 rounded-xl border border-white/10">
                    <span className="text-2xl sm:text-3xl font-mono font-black text-[#f58220] tracking-widest">
                      {firestickApp.downloader_code}
                    </span>
                    <button
                      onClick={() => handleCopyDownloaderCode(firestickApp.downloader_code!)}
                      className="px-4 py-2 rounded-lg bg-white text-slate-900 font-extrabold text-xs uppercase tracking-wider hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedCode === firestickApp.downloader_code ? "✓ COPIED!" : "COPY CODE"}
                    </button>
                  </div>
                </div>
              )}

              {/* Direct Play Store Link */}
              <div className="pt-2">
                <a
                  href="https://play.google.com/store/apps/details?id=com.multicablebd.user"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M3.609 1.814L14.793 13 3.61 24.186A2.38 2.38 0 013 22.515V3.485c0-.649.224-1.25.609-1.671zm12.62 12.62L18.7 16.9l-13.68 7.9c-.3.17-.64.26-.98.26l12.189-10.626zm0-4.868L3.04.939a2.38 2.38 0 01.98.26l13.68 7.9-1.471 1.469zm1.414 1.414l3.778 2.181a1.5 1.5 0 010 2.598l-3.778 2.181-2.457-2.457 2.457-2.503z" />
                  </svg>
                  <span>Get it on Google Play Store ➔</span>
                </a>
              </div>
            </div>

            {/* Right Side Device Mockup */}
            <div className="relative z-10 w-full max-w-[280px] aspect-[9/18] rounded-[36px] border-4 border-slate-700 shadow-2xl overflow-hidden bg-slate-900 shrink-0 group">
              <Image
                src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
                alt="Multicable BD Smartphone App Preview"
                fill
                priority
                unoptimized
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between pt-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[9px] font-mono text-white/80 font-bold bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-xs">
                    4K LIVE
                  </span>
                </div>
                <div className="text-center pb-2">
                  <span className="text-[10px] font-extrabold text-[#f58220] uppercase tracking-widest block">
                    MULTICABLE TV APP
                  </span>
                  <span className="text-xs font-black text-white">
                    Stream Anywhere
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Platform Releases Cards Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-[#101e2e]">Available Platform Downloads</h2>
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                {apps.length} ACTIVE RELEASES
              </span>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                Loading app releases...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {apps.map((app) => (
                  <div
                    key={app.id}
                    className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-orange-100 text-[#f58220] text-xs font-black uppercase tracking-wider">
                          {app.platform}
                        </span>
                        <span className="text-xs font-mono font-black text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                          {app.version}
                        </span>
                      </div>

                      {app.notes && (
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {app.notes}
                        </p>
                      )}

                      {app.file_size && (
                        <div className="text-[11px] font-bold text-slate-400">
                          Package Size: <span className="text-slate-700">{app.file_size}</span>
                        </div>
                      )}

                      {app.downloader_code && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>FireStick Code: <strong className="text-[#f58220] font-mono text-sm">{app.downloader_code}</strong></span>
                          <button
                            onClick={() => handleCopyDownloaderCode(app.downloader_code!)}
                            className="text-[#f58220] hover:underline font-black text-[11px] uppercase cursor-pointer"
                          >
                            {copiedCode === app.downloader_code ? "✓ Copied" : "Copy"}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <a
                        href={app.download_url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <span>⬇️ Download {app.platform.includes("Apple") ? "App" : "APK"} ({app.version})</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Installation Guides Accordion Section */}
          <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-8 sm:p-10 space-y-6">
            <div>
              <span className="text-[#f58220] text-xs font-bold tracking-[0.2em] uppercase block mb-1">
                EASY SETUP GUIDES
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#101e2e]">
                How to Install Multicable BD App
              </h2>
            </div>

            {/* Guide Category Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              <button
                onClick={() => setActiveGuideTab("firestick")}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-all cursor-pointer ${
                  activeGuideTab === "firestick"
                    ? "bg-[#0c1826] text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                🔥 Amazon FireStick
              </button>
              <button
                onClick={() => setActiveGuideTab("android")}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-all cursor-pointer ${
                  activeGuideTab === "android"
                    ? "bg-[#0c1826] text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                🤖 Android TV Box
              </button>
              <button
                onClick={() => setActiveGuideTab("smarttv")}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase transition-all cursor-pointer ${
                  activeGuideTab === "smarttv"
                    ? "bg-[#0c1826] text-white shadow-md"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                📺 Smart TV / Apple TV
              </button>
            </div>

            {/* Guide Step Details */}
            {activeGuideTab === "firestick" && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">1</span>
                  <div>Open your FireStick <strong>Settings $\rightarrow$ My Fire TV $\rightarrow$ Developer Options</strong> and enable <strong>Install Unknown Apps</strong> for Downloader.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">2</span>
                  <div>Launch the <strong>Downloader App</strong> on your FireStick and type code <strong className="text-[#f58220] font-mono font-black text-sm">279410</strong> into the URL bar.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">3</span>
                  <div>Click <strong>Install</strong> when the download finishes, log in with your Multicable BD credentials, and enjoy live 4K streaming!</div>
                </div>
              </div>
            )}

            {activeGuideTab === "android" && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">1</span>
                  <div>Click the <strong>Download Android APK</strong> button above directly on your Android TV or Mobile device browser.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">2</span>
                  <div>Tap the downloaded <code>multicable-v2.4.1.apk</code> file to begin automatic installation.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">3</span>
                  <div>Open the Multicable TV App and start watching 250+ live Bengali &amp; international HD channels.</div>
                </div>
              </div>
            )}

            {activeGuideTab === "smarttv" && (
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">1</span>
                  <div>Open the <strong>App Store</strong> on your Apple TV, Samsung Tizen Store, or LG Content Store.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">2</span>
                  <div>Search for <strong>Multicable BD</strong> or <strong>TBOX Stream</strong> and click Install.</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f58220] text-white font-black flex items-center justify-center shrink-0">3</span>
                  <div>Input your subscription credentials or pair via QR code on your mobile phone.</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Limitless Entertainment Section */}
      <LimitlessSection />

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
