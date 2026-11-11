"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";

import {
  getCartItems,
  removeFromCart,
  updateCartQuantity,
  updateCartAppCount,
  addToCart,
  CartItem,
} from "@/utils/cartStorage";

import { fetchAdminPlans, AdminPlan } from "@/utils/adminApi";

export default function CartPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [recommendedPlans, setRecommendedPlans] = useState<AdminPlan[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadCartAndPlans = async () => {
      setCartItems(getCartItems());
      const plans = await fetchAdminPlans();
      setRecommendedPlans(plans);
    };

    loadCartAndPlans();

    window.addEventListener("storage", loadCartAndPlans);
    window.addEventListener("tbox_cart_change", loadCartAndPlans);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", loadCartAndPlans);
      window.removeEventListener("tbox_cart_change", loadCartAndPlans);
    };
  }, []);

  const handleRemove = (id: string) => {
    const updated = removeFromCart(id);
    setCartItems(updated);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    const updated = updateCartQuantity(id, delta);
    setCartItems(updated);
  };

  const handleUpdateAppCount = (id: string, delta: number) => {
    const updated = updateCartAppCount(id, delta);
    setCartItems(updated);
  };

  const handleAddRecommendedPlan = (plan: AdminPlan) => {
    const itemToAdd = {
      id: `plan-${plan.id}`,
      name: plan.name,
      price: plan.price,
      devices: `${plan.devices_count} DEVICE PLAN`,
      duration: `${plan.duration_months} MONTHS`,
    };
    const updated = addToCart(itemToAdd);
    setCartItems(updated);
  };

  const baseItemTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const appTotal = cartItems.reduce((acc, item) => {
    const appCost = item.appCount && item.appCount > 0 ? (item.appCount - 1) * 3 : 0;
    return acc + appCost;
  }, 0);

  const subtotal = baseItemTotal + appTotal;
  const activationFee = cartItems.length > 0 ? 5.0 : 0.0;
  const grandTotal = subtotal + activationFee;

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
            alt="Shopping Cart Banner Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Shopping <span className="text-[#f58220] font-black">Cart</span>
          </h1>

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white/80 uppercase tracking-widest">
            <Link href="/" className="hover:text-white transition-colors">
              HOME
            </Link>
            <span className="text-[#f58220]">•</span>
            <span className="text-[#f58220] font-bold">CART</span>
          </div>
        </div>
      </section>

      {/* Main Shopping Cart Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Selected Cart Items & Recommended Cards */}
            <div className="lg:col-span-8 space-y-8">
              {cartItems.length === 0 ? (
                <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-12 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center mx-auto text-3xl">
                    🛒
                  </div>
                  <h3 className="text-xl font-black text-slate-900">Your Cart is Currently Empty</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Pick a recommended package plan below or explore our full package catalog to get started.
                  </p>
                  <Link
                    href="/packages"
                    className="inline-block px-6 py-3 rounded-2xl bg-[#f58220] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20"
                  >
                    Explore Package Plans →
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-lg sm:text-xl font-extrabold text-[#101e2e]">
                            {item.name}
                          </h2>
                          <span className="bg-orange-50 text-[#f58220] px-2.5 py-0.5 rounded font-black text-[10px] uppercase tracking-wider border border-orange-200/60">
                            {item.devices || "1 DEVICE PLAN"}
                          </span>
                          <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded font-black text-[10px] uppercase tracking-wider">
                            {item.duration || "1 MONTHS"}
                          </span>
                        </div>

                        {/* Price & Quantity Stepper Columns */}
                        <div className="flex items-center gap-6 sm:gap-8 shrink-0 ml-auto">
                          <div className="text-center">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                              UNIT PRICE
                            </span>
                            <span className="text-sm sm:text-base font-black text-slate-800">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          <div className="text-center">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                              QUANTITY
                            </span>
                            <div className="border border-slate-200/80 bg-slate-50/50 rounded-xl px-3 py-1 flex items-center gap-3 font-bold text-xs text-slate-800">
                              <button
                                onClick={() => handleUpdateQuantity(item.id, -1)}
                                className="text-slate-400 hover:text-slate-800 transition-colors cursor-pointer px-0.5"
                              >
                                –
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                onClick={() => handleUpdateQuantity(item.id, 1)}
                                className="text-slate-400 hover:text-slate-800 transition-colors cursor-pointer px-0.5"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="text-center">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
                              TOTAL
                            </span>
                            <span className="text-lg sm:text-xl font-black text-[#f58220]">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>

                          <button
                            onClick={() => handleRemove(item.id)}
                            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-50 text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                            title="Remove from cart"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* Mobile App Add-on Option */}
                      <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-200/60 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-base">📱</span>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block">
                              Include Mobile Phone App(s)
                            </span>
                            <span className="text-xs font-bold text-[#f58220]">
                              +$3.00/mo per app{" "}
                              <span className="text-emerald-500 font-bold ml-1">
                                (First App Free!)
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="border border-slate-200/80 bg-white rounded-xl px-2.5 py-1 flex items-center gap-2.5 text-xs font-bold text-slate-700 shadow-sm shrink-0">
                          <button
                            onClick={() => handleUpdateAppCount(item.id, -1)}
                            className="text-slate-400 hover:text-slate-800 transition-colors px-1 cursor-pointer"
                          >
                            –
                          </button>
                          <span className="w-4 text-center">{item.appCount || 0}</span>
                          <button
                            onClick={() => handleUpdateAppCount(item.id, 1)}
                            className="text-slate-400 hover:text-slate-800 transition-colors px-1 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* RECOMMENDED Section Grid */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-black tracking-widest uppercase text-slate-500 mb-1">
                      <span>RECOMMENDED</span>{" "}
                      <span className="text-[#f58220] font-bold">| POPULAR PACKAGES</span>
                    </div>
                    <div className="w-8 h-0.5 bg-[#f58220] rounded-full" />
                  </div>
                  <span className="w-7 h-7 rounded-full bg-orange-100 text-amber-500 flex items-center justify-center text-xs">
                    ★
                  </span>
                </div>

                {/* Grid of Recommended Packages dynamically fetched from API */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {recommendedPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-3xl border border-slate-200/80 p-5 flex items-center justify-between gap-4 hover:border-orange-300 transition-all bg-white shadow-sm relative overflow-hidden group"
                    >
                      {plan.is_popular && (
                        <div className="absolute top-0 right-0 bg-[#f58220] text-white text-[8px] font-black px-2.5 py-0.5 rounded-bl-lg uppercase">
                          POPULAR
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5 mb-1 text-[9px] font-extrabold uppercase">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {plan.devices_count} DEVICE{plan.devices_count > 1 ? "S" : ""}
                          </span>
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {plan.duration_months} MONTH{plan.duration_months > 1 ? "S" : ""}
                          </span>
                        </div>
                        <h3 className="font-black text-[#101e2e] text-xs uppercase tracking-wider mb-1 group-hover:text-[#f58220] transition-colors">
                          {plan.name}
                        </h3>
                        <div className="text-sm font-black text-[#f58220]">
                          ${plan.price.toFixed(2)}{" "}
                          <span className="text-[9px] font-medium text-slate-400">/ MONTH</span>
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 mt-0.5 line-clamp-1">
                          {plan.description}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddRecommendedPlan(plan)}
                        className="w-10 h-10 rounded-2xl bg-[#f58220] hover:bg-[#e06d10] text-white font-black text-xl flex items-center justify-center shadow-md shadow-orange-500/25 transition-all cursor-pointer transform active:scale-95 shrink-0"
                        title="Add recommended plan to cart"
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Cart Totals Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden text-slate-800 space-y-6">
                {/* Header */}
                <div className="bg-[#0f172a] text-white p-6 sm:p-7">
                  <h2 className="text-xl font-black text-white tracking-tight">
                    Cart Totals
                  </h2>
                </div>

                {/* Subtotal & Total Rows */}
                <div className="p-6 sm:p-7 pt-0 space-y-4">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-black text-[#101e2e] text-base">${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm font-bold text-slate-600">
                    <span>Activation Fee ($5/Order)</span>
                    <span className="font-black text-[#101e2e] text-base">${activationFee.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                    <span className="text-base font-extrabold text-[#101e2e]">Total</span>
                    <span className="text-2xl font-black text-[#f58220]">${grandTotal.toFixed(2)}</span>
                  </div>

                  {/* Proceed to Checkout Button */}
                  <div className="pt-2">
                    <Link
                      href="/checkout"
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-orange-500/25 transition-all text-center block transform active:scale-98 cursor-pointer"
                    >
                      <span>PROCEED TO CHECKOUT →</span>
                    </Link>
                  </div>

                  {/* Payment Method Badges & SSL */}
                  <div className="pt-4 border-t border-slate-100 text-center space-y-3">
                    <div className="flex items-center justify-center gap-2 opacity-70">
                      <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-700">VISA</span>
                      <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-700">Mastercard</span>
                      <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-700">Stripe</span>
                      <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-700">PayPal</span>
                    </div>

                    <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase block">
                      SSL SECURE PAYMENT
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
