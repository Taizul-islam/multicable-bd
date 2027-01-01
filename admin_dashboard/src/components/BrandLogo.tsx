"use client";

import Link from "next/link";
import Image from "next/image";

interface BrandLogoProps {
  className?: string;
  isDark?: boolean;
}

export default function BrandLogo({ className = "", isDark = true }: BrandLogoProps) {
  return (
    <Link href="/" className={`inline-flex items-center gap-3 group ${className}`}>
      {/* Brand Logo Image */}
      <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-md shrink-0 border border-slate-700/80 bg-slate-900">
        <Image src="/images/logo.jpeg" alt="Proyazan Media Logo" fill unoptimized className="object-cover" />
      </div>

      {/* Text Group */}
      <div className="flex flex-col">
        <span
          className={`font-black tracking-tight text-lg sm:text-xl leading-none font-sans ${
            isDark ? "text-white" : "text-[#0f172a]"
          }`}
        >
          Proyazan Media
        </span>
        <span className="text-[9px] font-extrabold text-[#00a3da] uppercase tracking-widest mt-1 block">
          Admin Portal
        </span>
      </div>
    </Link>
  );
}
