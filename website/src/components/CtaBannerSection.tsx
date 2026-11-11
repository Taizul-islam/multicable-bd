export default function CtaBannerSection() {
  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[32px] bg-[#293545] p-8 sm:p-12 lg:p-16 overflow-hidden shadow-[0_15px_50px_rgba(0,0,0,0.2),0_0_60px_rgba(245,130,32,0.15)] border border-white/10">
          {/* Subtle ambient corner gradient glow */}
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#f58220]/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#f58220]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12">
            {/* Left Content */}
            <div className="max-w-2xl">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#f58220] text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-sm mb-5">
                PREMIUM EXPERIENCE
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight mb-5">
                Choose Your Perfect{" "}
                <span className="text-[#f58220]">Entertainment</span> Package
              </h2>

              <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed max-w-lg">
                Unlock a world of premium content, live sports, and local channels with our
                state-of-the-art IPTV service.
              </p>
            </div>

            {/* Right Action Button */}
            <div className="shrink-0 pt-2 lg:pt-0">
              <a
                href="#packages"
                className="inline-flex items-center gap-2.5 px-8 sm:px-10 py-4 sm:py-4.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(245,130,32,0.4)] transition-all transform hover:-translate-y-0.5 active:scale-95"
              >
                <span>VIEW PACKAGES</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
