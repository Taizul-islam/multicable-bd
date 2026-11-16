"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import LogoutModal from "@/components/LogoutModal";
import UserSidebar from "@/components/UserSidebar";
import { getCurrentUser, UserProfile } from "@/utils/googleAuth";

export default function ProfileInfoPage() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Profile Form States
  const [user, setUser] = useState<UserProfile>({
    name: "Taizul Islam",
    email: "mdtaizulislam50@gmail.com",
    provider: "google",
  });

  const [fullName, setFullName] = useState("Taizul Islam");
  const [email, setEmail] = useState("mdtaizulislam50@gmail.com");
  const [primaryPhone, setPrimaryPhone] = useState("01723733950");
  const [altPhone, setAltPhone] = useState("");

  const [streetAddress, setStreetAddress] = useState("");
  const [country, setCountry] = useState("United States (US)");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");

  const [sameAsBilling, setSameAsBilling] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setFullName(currentUser.name);
      setEmail(currentUser.email);
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Profile changes saved successfully!");
  };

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
            alt="Profile Management Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-extrabold text-white/70 uppercase tracking-widest mb-6">
            <Link href="/dashboard" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 00-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>DASHBOARD</span>
            </Link>
            <span className="text-[#f58220]">›</span>
            <span className="text-[#f58220]">PROFILE MANAGEMENT</span>
          </div>

          {/* Wide Profile Banner Card */}
          <div className="rounded-3xl bg-[#1d2736]/90 border border-white/10 p-6 sm:p-8 shadow-2xl flex flex-wrap items-center justify-between gap-6 backdrop-blur-md">
            {/* Left User Details */}
            <div className="flex items-center gap-5">
              {/* Avatar Circle */}
              <div className="relative shrink-0">
                {user.picture ? (
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-orange-500/30 relative shadow-lg">
                    <Image src={user.picture} alt={user.name} fill unoptimized sizes="64px" className="object-cover" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#0f172a] text-white flex items-center justify-center font-black text-xl border border-orange-500/30 shadow-lg">
                    <span className="text-white">TA</span>
                  </div>
                )}
                {/* Green Check Badge */}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-[#1d2736] flex items-center justify-center text-white">
                  <svg className="w-3 h-3 stroke-current" fill="none" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {user.name}
                  </h1>
                  <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>VERIFIED ACCOUNT</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Member since Oct 2026</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Account Status Badge */}
            <div className="shrink-0">
              <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold px-4.5 py-2 rounded-full uppercase tracking-wider flex items-center gap-2 shadow-inner">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>ACCOUNT ACTIVE</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Profile Content Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: User Profile Sidebar */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <UserSidebar
                activeItem="profile-info"
                onLogoutClick={() => setIsLogoutModalOpen(true)}
              />
            </div>

            {/* Right Column: Profile Form Cards */}
            <div className="lg:col-span-8 space-y-6">
              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* 1. Personal Details Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-orange-100/70 text-[#f58220] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#101e2e]">
                          Personal Details
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          Your primary identity and direct contact numbers
                        </p>
                      </div>
                    </div>

                    <span className="bg-orange-50 text-[#f58220] border border-orange-200/60 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>SECURE</span>
                    </span>
                  </div>

                  {/* Form 2x2 Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Legal Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Account Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Primary Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={primaryPhone}
                        onChange={(e) => setPrimaryPhone(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Secondary / Alt Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        placeholder="Alternate phone number"
                        value={altPhone}
                        onChange={(e) => setAltPhone(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Billing Address Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#101e2e]">
                          Billing Address
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          Official address used for invoices, card verification and tax compliance
                        </p>
                      </div>
                    </div>

                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shrink-0 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>PRIMARY ADDRESS</span>
                    </span>
                  </div>

                  {/* Street Address */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Street Address / House No. / Suite <span className="text-red-500">*</span>{" "}
                      <span className="text-slate-400 font-normal">(Start typing for instant address suggestions)</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#f58220]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. 123 Main Street, Apt 4B"
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all"
                      />
                    </div>
                  </div>

                  {/* 4-Column Location Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Country <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-xs sm:text-sm font-semibold text-slate-800 transition-all"
                      >
                        <option value="United States (US)">United States (US)</option>
                        <option value="Canada (CA)">Canada (CA)</option>
                        <option value="United Kingdom (UK)">United Kingdom (UK)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        State <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-xs sm:text-sm text-slate-600 transition-all"
                      >
                        <option value="">Select State...</option>
                        <option value="NY">New York</option>
                        <option value="CA">California</option>
                        <option value="TX">Texas</option>
                        <option value="FL">Florida</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        City <span className="text-slate-400 font-normal">(Select or write)</span> <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-xs sm:text-sm text-slate-600 transition-all"
                      >
                        <option value="">Select State first</option>
                        <option value="New York">New York</option>
                        <option value="Los Angeles">Los Angeles</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Postal / Zip Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 10001"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-xs sm:text-sm text-slate-800 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Shipping Details Card */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6">
                  {/* Card Header & Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-orange-100/70 text-[#f58220] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#101e2e]">
                          Shipping Details
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          Destination for hardware, Android TV boxes and accessories
                        </p>
                      </div>
                    </div>

                    {/* Same as Billing Toggle */}
                    <label className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:bg-slate-100 transition-colors shrink-0">
                      <span className="text-xs font-bold text-slate-700">Same as Billing Address</span>
                      <div
                        onClick={() => setSameAsBilling(!sameAsBilling)}
                        className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                          sameAsBilling ? "bg-[#f58220]" : "bg-slate-300"
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                            sameAsBilling ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </div>
                    </label>
                  </div>

                  {/* Synchronized Address Notice */}
                  {sameAsBilling && (
                    <div className="rounded-2xl bg-orange-50/70 border border-orange-200/70 p-5 flex items-start gap-4 text-slate-700">
                      <div className="w-8 h-8 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-[#101e2e] mb-1">
                          Shipping address synchronized with billing address
                        </h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Your hardware dispatches and package deliveries will automatically ship to
                          your designated billing address above. Uncheck the toggle if you require
                          delivery to a different location or recipient.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Bottom Save / Discard Action Bar */}
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-xs text-slate-500 font-medium max-w-md">
                    <svg className="w-4 h-4 text-[#f58220] shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span>Your details are securely saved and used for future deliveries and invoices.</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-auto">
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard")}
                      className="px-6 py-3 rounded-2xl text-slate-500 font-extrabold text-xs uppercase tracking-wider hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      DISCARD
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3.5 rounded-2xl bg-[#f58220] hover:bg-[#e06d10] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all flex items-center gap-2 transform active:scale-98 cursor-pointer"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>SAVE PROFILE CHANGES</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </main>
  );
}
