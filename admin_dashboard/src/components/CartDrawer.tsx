"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchAdminPlans, AdminPlan } from "@/utils/adminApi";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  devices?: string;
  duration?: string;
  quantity: number;
  appCount?: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, "quantity">) => void;
  onRemoveFromCart: (id: string) => void;
  onUpdateQuantity?: (id: string, delta: number) => void;
  onUpdateAppCount?: (id: string, delta: number) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onUpdateQuantity,
  onUpdateAppCount,
}: CartDrawerProps) {
  const [dbPlans, setDbPlans] = useState<AdminPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => {
    const itemBase = item.price * item.quantity;
    const appCost = item.appCount && item.appCount > 0 ? (item.appCount - 1) * 3 : 0;
    return acc + itemBase + appCost;
  }, 0);

  // Lock body scroll & load real DB plans
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      loadPlans();
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const loadPlans = async () => {
    setLoadingPlans(true);
    const plans = await fetchAdminPlans();
    setDbPlans(plans);
    setLoadingPlans(false);
  };

  // Map real database plans into cart format
  const recommendedPlans = dbPlans.map((p) => {
    const monthlyPrice = (p.price / (p.duration_months || 1)).toFixed(2);
    return {
      id: `plan-${p.id}`,
      name: p.name,
      price: p.price,
      devices: `${p.devices_count} DEVICE${p.devices_count > 1 ? "S" : ""} PLAN`,
      duration: `${p.duration_months} MONTH${p.duration_months > 1 ? "S" : ""}`,
      discount: p.is_popular ? "POPULAR" : null,
      monthlyRate: monthlyPrice,
      savings: p.duration_months > 1 ? "Long-Term Value" : null,
    };
  });

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col justify-between overflow-hidden transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Dark Header Banner */}
        <div className="bg-[#2b384c] text-white p-6 rounded-b-3xl shadow-lg relative shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/20 border border-orange-500/30 text-[#f58220] flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 100-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <h2 className="text-xl font-black text-white">Shopping Cart</h2>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center shadow transition-colors cursor-pointer"
              aria-label="Close cart"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Upgrade Banner Notice */}
          <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10 flex items-start gap-3 mt-4 text-xs font-medium text-slate-200">
            <div className="w-7 h-7 rounded-xl bg-[#f58220] text-white flex items-center justify-center shrink-0 shadow-sm font-bold text-sm">
              ⚡
            </div>
            <p className="leading-snug">
              {cartItems.length > 0 ? (
                <span>
                  Spend just <span className="text-[#f58220] font-black">$50.00</span> more to upgrade to <span className="text-[#f58220] font-black">1 Devices for 3 Months!</span>
                </span>
              ) : (
                "Your cart is empty. Pick a recommended package below for instant activation!"
              )}
            </p>
          </div>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Cart Items List or Empty State */}
          {cartItems.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-slate-200 p-8 text-center bg-slate-50/50 my-2">
              <div className="w-16 h-16 rounded-full bg-orange-100/70 text-[#f58220] flex items-center justify-center mx-auto mb-3 shadow-inner">
                <svg className="w-8 h-8 fill-current" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 100-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <h3 className="text-base font-extrabold text-[#101e2e] mb-1">Your Cart is Empty</h3>
              <p className="text-xs text-slate-400 font-medium">Add a recommended streaming package below to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-slate-200/80 p-5 bg-white shadow-sm space-y-4"
                >
                  {/* Top Line: Title, Duration Badge, Trash Button, Price */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-[#101e2e] text-sm sm:text-base">
                        {item.name}
                      </h4>
                      <span className="bg-slate-100 text-slate-600 font-black text-[9px] uppercase px-2 py-0.5 rounded tracking-wider">
                        {item.duration || "1 MONTHS"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => onRemoveFromCart(item.id)}
                        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-red-50 text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                      <div className="text-lg font-black text-[#f58220]">
                        ${item.price.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 font-medium -mt-2">
                    1 Device x ${item.price.toFixed(2)}
                  </p>

                  {/* Mobile App Add-on Option */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div>
                      <span className="text-xs font-bold text-slate-700 block">
                        Include Mobile Phone App(s)
                      </span>
                      <span className="text-[11px] font-bold text-[#f58220]">
                        +$3.00/mo per app{" "}
                        <span className="text-emerald-500 font-bold ml-1">
                          (First App Free!)
                        </span>
                      </span>
                    </div>

                    {/* App Stepper */}
                    <div className="border border-slate-200/80 rounded-xl px-2 py-1 flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50/50 shrink-0">
                      <button
                        onClick={() => onUpdateAppCount && onUpdateAppCount(item.id, -1)}
                        className="text-slate-400 hover:text-slate-800 transition-colors px-1 cursor-pointer"
                      >
                        –
                      </button>
                      <span className="w-4 text-center">{item.appCount || 0}</span>
                      <button
                        onClick={() => onUpdateAppCount && onUpdateAppCount(item.id, 1)}
                        className="text-slate-400 hover:text-slate-800 transition-colors px-1 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Quantity Stepper & Plan Label */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="border border-slate-200/80 rounded-2xl px-3.5 py-1.5 flex items-center gap-3.5 font-black text-sm text-slate-800 bg-slate-50/50">
                      <button
                        onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, -1)}
                        className="text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        –
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, 1)}
                        className="text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-black text-[#f58220] tracking-wider uppercase ml-auto">
                      {item.devices || "1 DEVICE PLAN"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* DYNAMIC RECOMMENDED PACKAGES SECTION */}
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex items-center justify-between text-[11px] font-black tracking-widest uppercase text-slate-500 mb-1">
                <div>
                  <span>RECOMMENDED</span>{" "}
                  <span className="text-[#f58220] font-bold">| POPULAR PACKAGES</span>
                </div>
                <span className="text-amber-400">★</span>
              </div>
              <div className="w-8 h-0.5 bg-[#f58220] rounded-full mb-3" />
            </div>

            {/* Recommended Item List */}
            {loadingPlans ? (
              <div className="py-4 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                Loading database packages...
              </div>
            ) : recommendedPlans.length === 0 ? (
              <div className="py-4 text-center text-xs font-semibold text-slate-400">
                No active packages found in database.
              </div>
            ) : (
              <div className="space-y-3">
                {recommendedPlans.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-3xl border border-slate-200/80 p-4 flex items-center justify-between gap-4 hover:border-orange-300 transition-all bg-white shadow-sm relative overflow-hidden group"
                  >
                    {rec.discount && (
                      <div className="absolute top-0 right-0 bg-[#f58220] text-white text-[8px] font-black px-2.5 py-0.5 rounded-bl-lg uppercase shadow-xs">
                        {rec.discount}
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-1.5 mb-1 text-[9px] font-extrabold uppercase">
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {rec.devices}
                        </span>
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {rec.duration}
                        </span>
                      </div>

                      <h4 className="font-black text-[#101e2e] text-xs uppercase tracking-wider mb-1 group-hover:text-[#f58220] transition-colors">
                        {rec.name}
                      </h4>

                      <div className="text-xs font-black text-[#f58220]">
                        ${rec.monthlyRate} <span className="text-[9px] font-medium text-slate-400">/ MONTH</span>
                      </div>

                      {rec.savings && (
                        <div className="text-[10px] font-bold text-emerald-500 mt-0.5">
                          {rec.savings}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() =>
                        onAddToCart({
                          id: rec.id,
                          name: rec.name,
                          price: rec.price,
                          devices: rec.devices,
                          duration: rec.duration,
                        })
                      }
                      className="w-10 h-10 rounded-2xl bg-[#f58220] hover:bg-[#e06d10] text-white font-black text-xl flex items-center justify-center shadow-md shadow-orange-500/25 transition-all cursor-pointer transform active:scale-95 shrink-0"
                      title="Add package to cart"
                    >
                      +
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Bar with Subtotal & Dual Buttons */}
        <div className="p-6 border-t border-slate-100 bg-white space-y-4 shadow-lg shrink-0">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
            <span>SUBTOTAL</span>
            <span className="text-2xl font-black text-[#101e2e]">${subtotal.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/cart"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl border-2 border-slate-200 hover:border-[#f58220] hover:bg-orange-50 text-[#f58220] font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center text-center block cursor-pointer"
            >
              View Cart
            </Link>

            <Link
              href="/cart"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white font-extrabold text-xs tracking-wider uppercase shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center text-center block cursor-pointer"
            >
              Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
