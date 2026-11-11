"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchLiveStreams, XtreamStream } from "@/utils/channelsApi";

const DEFAULT_FALLBACK_CHANNELS: XtreamStream[] = [
  { stream_id: 1, name: "Channel 9 HD", stream_icon: "/images/channel-9.png", category_id: "1" },
  { stream_id: 2, name: "Al Quran TV", stream_icon: "/images/channel-quran.png", category_id: "1" },
  { stream_id: 3, name: "Islamic Peace TV", stream_icon: "/images/channel-islamic.png", category_id: "1" },
  { stream_id: 4, name: "Binodon TV", stream_icon: "/images/channel-binodon.png", category_id: "1" },
  { stream_id: 5, name: "71 Ekattor TV", stream_icon: "/images/channel-ekattor.png", category_id: "1" },
  { stream_id: 6, name: "Multicable Sports HD", stream_icon: "/images/who-we-are-family.png", category_id: "1" },
];

export default function VodChannelsSection() {
  const [channels, setChannels] = useState<XtreamStream[]>(DEFAULT_FALLBACK_CHANNELS);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRealChannels = async () => {
      setLoading(true);
      const liveStreams = await fetchLiveStreams();
      if (liveStreams && liveStreams.length > 0) {
        // Take 6 real channels with valid icons or names
        setChannels(liveStreams.slice(0, 6));
      }
      setLoading(false);
    };

    loadRealChannels();
  }, []);

  const handleImageError = (streamId: number) => {
    setImageErrorMap((prev) => ({ ...prev, [streamId]: true }));
  };

  return (
    <div className="overflow-hidden">
      {/* 1. Video on Demand Banner (Clean Dark Background without image overlay) */}
      <section className="relative bg-[#0c1826] py-16 sm:py-20 lg:py-24 text-white overflow-hidden border-b border-white/10">
        <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            {/* Left Content */}
            <div className="max-w-2xl text-left">
              <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
                FROM THE LIBRARY
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-black leading-tight tracking-tight mb-8">
                Watch unlimited movies and series anytime with our Video on Demand service.
              </h2>
              <div>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-bold text-sm sm:text-base shadow-xl shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                >
                  <span>Let&apos;s get started</span>
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Right Play Button Widget */}
            <div className="flex items-center justify-center shrink-0">
              <Link
                href="/channels"
                aria-label="Play Video Preview"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/10 hover:bg-[#f58220] border-2 border-white/70 backdrop-blur-md flex items-center justify-center transition-all duration-300 transform hover:scale-110 shadow-[0_0_30px_rgba(245,130,32,0.3)] group"
              >
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10 text-white fill-current ml-1 group-hover:scale-105 transition-transform"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Channels Showcase Section */}
      <section className="py-20 lg:py-28 bg-[#0c1826] text-white relative border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
              ENJOY YOUR FAVORITE CHANNELS
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-white tracking-tight leading-tight">
              Watch the Best Channels Anytime, Anywhere
            </h2>
          </div>

          {/* Real Channels Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 items-center justify-center">
            {channels.map((channel, idx) => {
              const hasImageError = imageErrorMap[channel.stream_id];
              return (
                <Link
                  key={channel.stream_id || idx}
                  href="/channels"
                  className="bg-white rounded-2xl p-4 sm:p-5 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 flex flex-col items-center justify-center aspect-[110/70] border border-slate-100 group text-slate-800"
                >
                  {channel.stream_icon && !hasImageError ? (
                    <img
                      src={channel.stream_icon}
                      alt={channel.name}
                      onError={() => handleImageError(channel.stream_id)}
                      className="max-h-12 w-auto object-contain transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center space-y-1">
                      <div className="w-9 h-9 rounded-xl bg-orange-100 text-[#f58220] font-black text-sm flex items-center justify-center">
                        📺
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-900 leading-tight line-clamp-2">
                        {channel.name}
                      </span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
