import Image from "next/image";

export default function AboutSection() {
  const featuresCol1 = ["250+ Channels", "Multi-Device Support", "Satellite TV"];
  const featuresCol2 = ["On-Demand Content", "DVR & Watch History", "Reliable & Engaging"];

  return (
    <section id="about" className="py-20 lg:py-28 bg-white text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Image Composition */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-[355/422] transition-transform duration-500 hover:scale-[1.02]">
              <Image
                src="/images/about-experience.png"
                alt="Friends watching TV together on a sofa"
                fill
                className="object-contain drop-shadow-xl"
              />
            </div>
          </div>

          {/* Right Column: Content */}
          <div className="lg:col-span-7">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
              ABOUT US
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] leading-tight tracking-tight mb-5">
              We Listen &amp; Work Together for a Great Experience
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
              At Multicable BD, we believe in creating an exceptional entertainment experience by
              understanding your needs and delivering reliable, high-quality streaming. Our goal is to
              make your viewing experience seamless, enjoyable, and convenient—whether at home or on
              the go.
            </p>

            {/* Features Check Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6 mb-6">
              <div className="space-y-3">
                {featuresCol1.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#f58220] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-sm font-bold text-slate-800">{item}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {featuresCol2.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#f58220] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-sm font-bold text-slate-800">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              Our mission goes beyond just delivering entertainment—we strive to connect people with
              what they love while maintaining quality, reliability, and innovation. With Multicable BD, every
              moment of streaming is designed to keep you engaged, informed, and entertained.
            </p>

            {/* Bottom Highlight Subscription Strip */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#f8fafc] border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <button className="px-6 py-3 rounded-xl bg-[#f58220] hover:bg-[#e07113] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all transform active:scale-95">
                Discover More
              </button>

              <div className="text-right">
                <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 tracking-[0.16em] uppercase">
                  SUBSCRIBED &amp; ENJOY
                </div>
                <div className="text-base sm:text-lg font-black text-slate-900">
                  $11.42 <span className="text-xs sm:text-sm font-semibold text-slate-500">/ month / device</span>
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  T&amp;C APPLY
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
