"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchSupportedDevices, SupportedDevice } from "@/utils/adminApi";

export default function DevicesSection() {
  const [devices, setDevices] = useState<SupportedDevice[]>([]);

  useEffect(() => {
    const loadDevices = async () => {
      const allDevs = await fetchSupportedDevices();
      setDevices(allDevs.filter((d) => d.is_active).slice(0, 8));
    };

    loadDevices();
  }, []);

  return (
    <section className="py-20 lg:py-24 bg-[#0d1624] text-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Heading & Description */}
          <div className="lg:col-span-6">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
              WATCH ON TOP DEVICES
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black leading-tight tracking-tight mb-5">
              Enjoy Your Favorite Channels Anytime, Anywhere
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-xl">
              Stream your favorite shows, movies, and live channels on over 20 of the most popular
              devices, including Smart TVs, smartphones, tablets, and computers. Multicable BD brings
              entertainment right to your fingertips, wherever you are.
            </p>

            <Link
              href="/devices"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white hover:bg-slate-100 text-[#0d1624] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-xl transition-all transform hover:-translate-y-0.5"
            >
              View All Devices
            </Link>
          </div>

          {/* Right Column: Device Tiles Grid */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-lg lg:max-w-none mx-auto">
              {devices.map((device) => (
                <Link
                  key={device.id}
                  href="/devices"
                  className="aspect-square rounded-2xl bg-[#1c2536] hover:bg-[#232e42] border border-white/5 flex flex-col items-center justify-center p-3 transition-all duration-300 transform hover:scale-105 shadow-lg group cursor-pointer text-center"
                >
                  {device.is_tbox ? (
                    <div className="px-3 py-1.5 rounded-lg bg-[#253244] text-white flex items-center gap-1 shadow">
                      <span className="text-[#00a3da] font-black text-xs">Multicable</span>
                      <span className="text-[10px] font-black uppercase text-white">TV</span>
                    </div>
                  ) : device.image_url ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <Image
                        src={device.image_url}
                        alt={device.name}
                        width={69}
                        height={69}
                        unoptimized
                        className="object-contain filter brightness-95 contrast-105 transition-transform group-hover:scale-110"
                      />
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-white/80">{device.name}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
