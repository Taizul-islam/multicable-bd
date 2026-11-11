import Image from "next/image";

export default function LimitlessSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#101b2c] text-white relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 translate-x-1/2 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Device Mockups & Offer Graphic */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[480px] aspect-[345/260] transition-transform duration-500 hover:scale-[1.02]">
              <Image
                src="/images/limitless-devices.png"
                alt="Multicable BD Limitless Entertainment across devices"
                fill
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>

          {/* Right Column: Heading, Bullets & CTA */}
          <div className="lg:col-span-6">
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#f58220] text-xs font-bold tracking-[0.2em] uppercase backdrop-blur-sm mb-4">
              PREMIUM CONNECTIVITY
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-white leading-tight tracking-tight mb-5">
              Limitless Entertainment,{" "}
              <span className="text-[#f58220]">Anywhere You Go.</span>
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-xl">
              Multicable BD is a cutting-edge digital streaming and IPTV service bringing over{" "}
              <strong className="text-white font-bold">200 live channels</strong>, trending movies,
              dramas, and international sports directly to your screen worldwide.
            </p>

            {/* Feature Bullets */}
            <div className="space-y-5 mb-8">
              {/* Bullet 1 */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#212f42] border border-white/10 flex items-center justify-center shrink-0 text-[#f58220] shadow">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">99.9% Reliable Uptime</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Enjoy crystal-clear HD and 4K streaming without frustrating buffering.
                  </p>
                </div>
              </div>

              {/* Bullet 2 */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#212f42] border border-white/10 flex items-center justify-center shrink-0 text-[#f58220] shadow">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">Multi-Device Compatibility</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Watch seamlessly on your Smart TV, Android, iOS, or web browser.
                  </p>
                </div>
              </div>
            </div>

            {/* Explore Packages Button */}
            <a
              href="#packages"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 text-[#0d1522] font-bold text-xs sm:text-sm tracking-wider uppercase shadow-xl transition-all transform hover:-translate-y-0.5 active:scale-95"
            >
              <span>Explore Packages</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
