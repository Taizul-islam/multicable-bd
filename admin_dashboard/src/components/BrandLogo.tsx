"use client";

import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  isDark?: boolean;
}

export default function BrandLogo({ className = "", isDark = true }: BrandLogoProps) {
  return (
    <Link href="/" className={`inline-flex items-center gap-3 group ${className}`}>
      {/* TV Icon */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          className="w-8 h-8 sm:w-10 sm:h-10 transition-transform group-hover:scale-105"
          viewBox="0 0 100 85"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Antenna */}
          <path
            d="M32 24 L16 6 M68 24 L84 6"
            stroke={isDark ? "#ffffff" : "#0f172a"}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* TV Outer Frame */}
          <rect
            x="6"
            y="20"
            width="88"
            height="58"
            rx="14"
            fill={isDark ? "transparent" : "#ffffff"}
            stroke={isDark ? "#ffffff" : "#0284c7"}
            strokeWidth="6"
          />
          {/* Cyan Inner Screen */}
          <rect
            x="16"
            y="28"
            width="68"
            height="42"
            rx="8"
            fill="#00a3da"
          />
        </svg>
      </div>

      {/* Text Group */}
      <div className="flex flex-col">
        <span
          className={`font-black tracking-tight text-xl sm:text-2xl leading-none font-sans ${
            isDark ? "text-white" : "text-[#0f172a]"
          }`}
        >
          Multicable
        </span>

        {/* Color Dots + .BD */}
        <div className="flex items-center gap-1 mt-1 text-[10px] font-black tracking-wider leading-none">
          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
          <span className="text-[#00a3da] font-black text-xs ml-0.5">.BD</span>
        </div>
      </div>
    </Link>
  );
}
