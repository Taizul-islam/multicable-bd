import Image from "next/image";

export default function WhoWeAreSection() {
  return (
    <section className="py-20 lg:py-28 bg-white text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Story & Mission */}
          <div className="lg:col-span-6">
            <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
              WHO WE ARE
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#101e2e] leading-tight tracking-tight mb-6">
              Providing Premium Bengali Entertainment Worldwide
            </h2>

            {/* Highlighted Cream Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#fff7ee] border border-orange-100 flex items-start gap-4 mb-6 shadow-sm">
              <div className="w-11 h-11 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 text-[#f58220]">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                Multicable BD is a leading digital streaming and IPTV service bringing over 200 live Bengali
                and international TV channels, movies, dramas, and world-class sports directly to
                viewers across the globe. Whether you are in the US, Europe, or Australia, we keep you
                connected with high-quality 4K channels and seamless streaming on Roku, Amazon
                Firestick, Apple TV, Smart TVs, and mobile devices.
              </p>
            </div>

            {/* Mission Statement */}
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-8">
              Our mission is to deliver a smooth and reliable entertainment experience for the
              Bengali diaspora, with features like 7-day DVR / catch-up TV, watch history, and
              on-demand content. Stay up-to-date with the latest news, enjoy your favorite shows, and
              never miss an important match with Multicable BD.
            </p>

            {/* CTA Button */}
            <a
              href="#packages"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-[#212c3d] hover:bg-[#151c27] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-md transition-all transform hover:-translate-y-0.5 active:scale-95"
            >
              Get Started Today
            </a>
          </div>

          {/* Right Column: Family Living Room & Floating Live TV Badge */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[480px] aspect-square transition-transform duration-500 hover:scale-[1.02]">
              <Image
                src="/images/who-we-are-family.png"
                alt="Family enjoying Bengali entertainment worldwide on Multicable BD"
                fill
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
