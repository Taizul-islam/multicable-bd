"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { forgotPasswordWithBackend, resetPasswordWithBackend } from "@/utils/authApi";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);

  // Form States
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Step 1: Request Reset PIN
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const result = await forgotPasswordWithBackend(email);
    setIsSubmitting(false);

    if (result.success) {
      if (result.reset_code) {
        setResetCode(result.reset_code); // Pre-fill PIN for smooth testing
      }
      setSuccessMessage(result.message);
      setStep(2);
    } else {
      setErrorMessage(result.message);
    }
  };

  // Step 2: Reset Password with PIN
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword !== confirmPassword) {
      setErrorMessage("New passwords do not match!");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    setIsSubmitting(true);
    const result = await resetPasswordWithBackend(email, resetCode, newPassword);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(result.message);
      setStep(3);
    } else {
      setErrorMessage(result.message);
    }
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
            alt="Forgot Password Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Forgot Password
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
            <span className="text-[#f58220]">Forgot Password</span>
          </div>
        </div>
      </section>

      {/* Main Forgot Password Section */}
      <section className="py-16 sm:py-24 bg-[#f8fafc] text-slate-800 flex-1 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-white shadow-2xl border border-slate-200/80 p-8 sm:p-10 text-center space-y-6">
          {/* Top Key Badge Icon */}
          <div className="w-14 h-14 rounded-full bg-orange-100/80 text-[#f58220] flex items-center justify-center mx-auto shadow-inner border border-orange-200/60">
            <svg className="w-7 h-7 fill-current" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H4v2H2v-4.586l6.257-6.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 1 1 0 000-2z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#101e2e] tracking-tight mb-2">
              {step === 1 && "Forgot Password"}
              {step === 2 && "Reset Your Password"}
              {step === 3 && "Password Reset Successful!"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium max-w-xs mx-auto">
              {step === 1 && "Enter your email address and we'll generate a verification code to reset your password."}
              {step === 2 && `Enter the 6-digit PIN sent to ${email} and choose your new password.`}
              {step === 3 && "Your password has been reset successfully. You can now log in with your new credentials."}
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-600 font-bold flex items-center gap-2 text-left">
              <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Step 1 Form: Request PIN */}
          {step === 1 && (
            <form onSubmit={handleRequestReset} className="space-y-5 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all transform active:scale-98 cursor-pointer disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>SENDING RESET PIN...</span>
                  </>
                ) : (
                  <span>Send Reset PIN</span>
                )}
              </button>
            </form>
          )}

          {/* Step 2 Form: Enter Code & New Password */}
          {step === 2 && (
            <form onSubmit={handleResetPassword} className="space-y-4 text-left">
              {successMessage && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 font-medium">
                  {successMessage}
                </div>
              )}

              {/* 6-Digit Reset PIN */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  6-Digit Verification PIN <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit PIN"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-bold tracking-widest text-center"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-10 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Confirm New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-10 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-[#f58220] focus:border-transparent outline-none text-sm text-slate-800 transition-all font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all transform active:scale-98 cursor-pointer disabled:opacity-70 flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>RESETTING PASSWORD...</span>
                  </>
                ) : (
                  <span>Reset Password</span>
                )}
              </button>
            </form>
          )}

          {/* Step 3: Success State */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-lg font-black">
                  ✓
                </div>
                <h3 className="font-extrabold text-emerald-800 text-sm">
                  Password Updated!
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {successMessage || "Your password has been updated in PostgreSQL database."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => router.push("/login")}
                className="w-full py-4 rounded-2xl bg-[#2b384c] hover:bg-[#1f2a3a] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all transform active:scale-98 cursor-pointer"
              >
                Go to Login Page
              </button>
            </div>
          )}

          {/* Back to Login Link */}
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-600 hover:text-[#f58220] transition-colors"
            >
              <span>← Back to Login</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
