"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import {
  fetchLiveCategories,
  fetchLiveStreams,
  getChannelLogoUrl,
  XtreamCategory,
  XtreamStream,
} from "@/utils/channelsApi";

interface FallbackChannel {
  id: string;
  name: string;
  category: "bangla" | "religious";
  image?: string;
  logoText?: string;
  logoColor?: string;
}

const FALLBACK_CHANNELS: FallbackChannel[] = [
  { id: "btv", name: "BTV News", category: "bangla", logoText: "BTV NEWS", logoColor: "#e11d48" },
  { id: "atn", name: "ATN Bangla", category: "bangla", logoText: "ATN BANGLA", logoColor: "#16a34a" },
  { id: "channel-i", name: "Channel i", category: "bangla", logoText: "CHANNEL i", logoColor: "#059669" },
  { id: "ntv", name: "NTV", category: "bangla", logoText: "NTV", logoColor: "#15803d" },
  { id: "rtv", name: "RTV", category: "bangla", logoText: "RTV", logoColor: "#0284c7" },
  { id: "mytv", name: "My TV", category: "bangla", logoText: "MY TV", logoColor: "#e11d48" },
  { id: "somoy", name: "Somoy TV", category: "bangla", logoText: "SOMOY", logoColor: "#dc2626" },
  { id: "jamuna", name: "Jamuna TV", category: "bangla", logoText: "JAMUNA TV", logoColor: "#b91c1c" },
  { id: "independent", name: "Independent TV", category: "bangla", logoText: "INDEPENDENT", logoColor: "#ea580c" },
  { id: "channel24", name: "Channel 24", category: "bangla", logoText: "CHANNEL 24", logoColor: "#9a3412" },
  { id: "tbn24", name: "TBN 24", category: "bangla", logoText: "TBN 24", logoColor: "#1e293b" },
  { id: "binodon", name: "Binodon TV", category: "bangla", image: "/images/channel-binodon.png", logoText: "BINODON" },
  { id: "news24", name: "News 24", category: "bangla", logoText: "NEWS 24", logoColor: "#0284c7" },
  { id: "dbc", name: "DBC News", category: "bangla", logoText: "DBC 24/7", logoColor: "#dc2626" },
  { id: "banglavision", name: "BanglaVision", category: "bangla", logoText: "BANGLAVISION", logoColor: "#16a34a" },
  { id: "gtv", name: "GTV", category: "bangla", logoText: "GTV", logoColor: "#c026d3" },
  { id: "atnnews", name: "ATN News", category: "bangla", logoText: "ATN NEWS", logoColor: "#dc2626" },
  { id: "ekattor", name: "Ekattor TV", category: "bangla", image: "/images/channel-ekattor.png", logoText: "EKATTOR" },
  { id: "nexus", name: "Nexus TV", category: "bangla", logoText: "NEXUS TV", logoColor: "#7c3aed" },
  { id: "channel9", name: "Channel 9", category: "bangla", image: "/images/channel-9.png", logoText: "CHANNEL 9" },
  { id: "tbn", name: "TBN", category: "bangla", logoText: "TBN", logoColor: "#7e22ce" },
  { id: "asian", name: "Asian TV", category: "bangla", logoText: "ASIAN TV", logoColor: "#ea580c" },
  { id: "satv", name: "SA TV", category: "bangla", logoText: "SA TV", logoColor: "#991b1b" },
  { id: "boishakhi", name: "Boishakhi TV", category: "bangla", logoText: "BOISHAKHI", logoColor: "#16a34a" },
  { id: "quran", name: "Al Quran TV", category: "religious", image: "/images/channel-quran.png", logoText: "AL QURAN TV" },
  { id: "islamic", name: "Islamic Peace TV", category: "religious", image: "/images/channel-islamic.png", logoText: "ISLAMIC PEACE TV" },
];

function findFallbackLogo(streamName: string): Partial<FallbackChannel> | null {
  if (!streamName) return null;
  const lower = streamName.toLowerCase();

  if (lower.includes("channel 9") || lower.includes("channel9")) {
    return { image: "/images/channel-9.png", logoText: "CHANNEL 9" };
  }
  if (lower.includes("ekattor") || lower.includes("71")) {
    return { image: "/images/channel-ekattor.png", logoText: "EKATTOR" };
  }
  if (lower.includes("binodon")) {
    return { image: "/images/channel-binodon.png", logoText: "BINODON" };
  }
  if (lower.includes("quran")) {
    return { image: "/images/channel-quran.png", logoText: "AL QURAN TV" };
  }
  if (lower.includes("peace") || lower.includes("islamic")) {
    return { image: "/images/channel-islamic.png", logoText: "ISLAMIC PEACE TV" };
  }

  const match = FALLBACK_CHANNELS.find(
    (fc) => lower.includes(fc.name.toLowerCase()) || fc.name.toLowerCase().includes(lower)
  );

  return match || null;
}

function getChannelInitials(name: string): string {
  if (!name) return "TV";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }
  return name.slice(0, 3).toUpperCase();
}

function LiveChannelCard({ stream }: { stream: XtreamStream }) {
  const [imgError, setImgError] = useState(false);
  const [fallbackImgError, setFallbackImgError] = useState(false);

  const fallbackData = findFallbackLogo(stream.name);
  const logoUrl = getChannelLogoUrl(stream.stream_icon);
  const initials = getChannelInitials(stream.name);

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl p-4 flex flex-col items-center justify-between aspect-[16/11] transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer group relative overflow-hidden">
      {!imgError && logoUrl ? (
        <div className="relative w-full h-12 flex items-center justify-center mb-2">
          {/* Stream logo routed via backend proxy to bypass HTTP mixed-content restrictions */}
          <img
            src={logoUrl}
            alt={stream.name || "Channel"}
            loading="lazy"
            className="object-contain max-h-12 w-auto transition-transform group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        </div>
      ) : fallbackData?.image && !fallbackImgError ? (
        <div className="relative w-full h-12 flex items-center justify-center mb-2">
          <img
            src={fallbackData.image}
            alt={stream.name || "Channel"}
            className="object-contain max-h-12 w-auto transition-transform group-hover:scale-105"
            onError={() => setFallbackImgError(true)}
          />
        </div>
      ) : fallbackData?.logoText ? (
        <div className="w-full h-12 flex items-center justify-center mb-2 text-center font-black text-xs tracking-wider uppercase">
          <span
            style={{ color: fallbackData.logoColor || "#f58220" }}
            className="group-hover:scale-105 transition-transform inline-block truncate px-1"
          >
            {fallbackData.logoText}
          </span>
        </div>
      ) : (
        <div className="w-full h-12 flex items-center justify-center mb-2">
          <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-100 to-amber-100 border border-orange-200 text-[#f58220] font-black text-xs tracking-wider uppercase group-hover:scale-105 transition-transform shadow-xs">
            {initials}
          </div>
        </div>
      )}

      <div className="text-center w-full">
        <div className="font-extrabold text-xs text-slate-900 truncate group-hover:text-[#f58220] transition-colors">
          {stream.name || "Channel"}
        </div>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">
          CH #{stream.num || stream.stream_id}
        </span>
      </div>
    </div>
  );
}

export default function ChannelsPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [categories, setCategories] = useState<XtreamCategory[]>([]);
  const [streams, setStreams] = useState<XtreamStream[]>([]);
  const [selectedCatId, setSelectedCatId] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    loadXtreamData();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadXtreamData = async () => {
    setLoading(true);
    const [fetchedCats, fetchedStreams] = await Promise.all([
      fetchLiveCategories(),
      fetchLiveStreams(),
    ]);

    setCategories(fetchedCats);
    setStreams(fetchedStreams);

    if (fetchedStreams && fetchedStreams.length > 0) {
      setIsLiveMode(true);
    } else {
      setIsLiveMode(false);
    }
    setLoading(false);
  };

  // Filter live streams by category & search query with strict null safety
  const filteredStreams = streams.filter((stream) => {
    if (!stream) return false;

    const streamCatId =
      stream.category_id !== null && stream.category_id !== undefined
        ? String(stream.category_id).trim()
        : "";

    const matchesCat =
      selectedCatId === "ALL" ||
      streamCatId === String(selectedCatId).trim();

    const streamName = stream.name ? String(stream.name).toLowerCase() : "";
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch = query === "" || streamName.includes(query);

    return matchesCat && matchesSearch;
  });

  // Fallback filtering
  const filteredFallbackChannels = FALLBACK_CHANNELS.filter((item) => {
    const matchesCat =
      selectedCatId === "ALL"
        ? true
        : selectedCatId.toLowerCase() === item.category;

    const matchesSearch =
      searchQuery.trim() === "" ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCat && matchesSearch;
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
            alt="Channels Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f58220]/20 border border-[#f58220]/40 text-[#f58220] font-bold text-xs uppercase tracking-widest mb-4 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#f58220] animate-pulse" />
            LIVE TV CHANNELS
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Live Stream <span className="text-[#f58220] italic">Channels</span>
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
            <span className="text-[#f58220]">Channels</span>
          </div>
        </div>
      </section>

      {/* Main Channels & Categories Section */}
      <section className="py-16 lg:py-24 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Mode Info Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 bg-white p-4 rounded-3xl border border-slate-200/80 shadow-md">
            {/* Search Input */}
            <div className="relative w-full sm:w-96">
              <input
                type="text"
                placeholder="Search live channels by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-[#f58220]"
              />
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Live Mode Badge / Indicator */}
            <div className="flex items-center gap-2">
              {isLiveMode ? (
                <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-xs uppercase tracking-wider border border-emerald-200 flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  XTREAM SERVER CONNECTED ({streams.length} CHANNELS)
                </span>
              ) : (
                <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 font-bold text-xs uppercase tracking-wider shrink-0">
                  FEATURED CHANNELS CATALOG
                </span>
              )}
            </div>
          </div>

          {/* Dynamic Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-12 scrollbar-none">
            <button
              onClick={() => setSelectedCatId("ALL")}
              className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 shrink-0 cursor-pointer ${
                selectedCatId === "ALL"
                  ? "bg-[#f58220] text-white shadow-lg shadow-orange-500/25"
                  : "bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50"
              }`}
            >
              ALL CHANNELS ({streams.length || FALLBACK_CHANNELS.length})
            </button>

            {isLiveMode
              ? categories.map((cat) => (
                  <button
                    key={cat.category_id}
                    onClick={() => setSelectedCatId(String(cat.category_id))}
                    className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 shrink-0 cursor-pointer ${
                      String(selectedCatId) === String(cat.category_id)
                        ? "bg-[#f58220] text-white shadow-lg shadow-orange-500/25"
                        : "bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50"
                    }`}
                  >
                    {cat.category_name}
                  </button>
                ))
              : [
                  { id: "bangla", name: "Bangla" },
                  { id: "religious", name: "Religious" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCatId(cat.id)}
                    className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 shrink-0 cursor-pointer ${
                      selectedCatId === cat.id
                        ? "bg-[#f58220] text-white shadow-lg shadow-orange-500/25"
                        : "bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
          </div>

          {/* Loading State Indicator */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-[#f58220] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
                Fetching live channels from server...
              </p>
            </div>
          ) : isLiveMode ? (
            /* Live Xtream Stream Channels Grid */
            filteredStreams.length === 0 ? (
              <div className="py-20 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                No matching live stream channels found in this category.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 lg:gap-6 max-w-6xl mx-auto">
                {filteredStreams.map((stream) => (
                  <LiveChannelCard key={stream.stream_id} stream={stream} />
                ))}
              </div>
            )
          ) : (
            /* Fallback Channels Grid */
            filteredFallbackChannels.length === 0 ? (
              <div className="py-20 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
                No matching channels found.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 lg:gap-6 max-w-6xl mx-auto">
                {filteredFallbackChannels.map((channel) => (
                  <div
                    key={channel.id}
                    className="rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl p-5 flex items-center justify-center aspect-[16/10] transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer group"
                  >
                    {channel.image ? (
                      <div className="relative w-full h-12 flex items-center justify-center">
                        <Image
                          src={channel.image}
                          alt={channel.name}
                          width={120}
                          height={50}
                          className="object-contain max-h-12 w-auto transition-transform group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="text-center font-black text-xs sm:text-sm tracking-wider uppercase">
                        <span
                          style={{ color: channel.logoColor || "#101e2e" }}
                          className="group-hover:scale-105 transition-transform inline-block"
                        >
                          {channel.logoText || channel.name}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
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
