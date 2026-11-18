"use client";

import { useState, useEffect } from "react";
import { fetchAdminPlans, AdminPlan } from "@/utils/adminApi";
import { addToCart } from "@/utils/cartStorage";

interface PricingSectionProps {
  onAddToCart?: (item?: any) => void;
}

export default function PricingSection({ onAddToCart }: PricingSectionProps) {
  const [deviceFilter, setDeviceFilter] = useState<number | "all">("all");
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlans = async () => {
      setLoading(true);
      const data = await fetchAdminPlans();
      setPlans(data);
      setLoading(false);
    };

    loadPlans();
  }, []);

  const handleCartAdd = (plan: AdminPlan) => {
    const itemToAdd = {
      id: `plan-${plan.id}`,
      name: plan.name,
      price: plan.price,
      devices: `${plan.devices_count} DEVICE PLAN`,
      duration: `${plan.duration_months} MONTHS`,
      trial_days: plan.trial_days || 0,
    };

    addToCart(itemToAdd);

    if (onAddToCart) {
      onAddToCart(itemToAdd);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("tbox_open_cart"));
    }
  };

  const filteredPlans = plans.filter((plan) => {
    if (deviceFilter === "all") return true;
    return plan.devices_count === deviceFilter;
  });

  return (
    <section id="packages" className="py-20 lg:py-28 bg-[#fbfcfd] text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block mb-3">
            SUBSCRIPTION PACKAGES
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight">
            Choose Your Subscription Plan
          </h2>

          {/* Device Tabs Selector */}
          <div className="inline-flex flex-wrap items-center justify-center p-1.5 mt-8 bg-white rounded-full border border-slate-200/80 shadow-sm gap-1">
            <button
              onClick={() => setDeviceFilter("all")}
              className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                deviceFilter === "all"
                  ? "bg-[#f58220] text-white shadow-md shadow-orange-500/25"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ALL PLANS
            </button>
            <button
              onClick={() => setDeviceFilter(1)}
              className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                deviceFilter === 1
                  ? "bg-[#f58220] text-white shadow-md shadow-orange-500/25"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ONE DEVICE
            </button>
            <button
              onClick={() => setDeviceFilter(2)}
              className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                deviceFilter === 2
                  ? "bg-[#f58220] text-white shadow-md shadow-orange-500/25"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              TWO DEVICE
            </button>
            <button
              onClick={() => setDeviceFilter(4)}
              className={`px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                deviceFilter === 4
                  ? "bg-[#f58220] text-white shadow-md shadow-orange-500/25"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              FOUR DEVICE
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
            Loading subscription package plans from API...
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
            No package plans found for selected device filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4 items-stretch">
            {filteredPlans.map((plan, index) => {
              const priceParts = plan.price.toFixed(2).split(".");
              return (
                <div
                  key={plan.id}
                  style={{ animationDelay: `${index * 120}ms` }}
                  className={`group relative rounded-[28px] flex flex-col justify-between transition-all duration-300 transform cursor-pointer ${
                    plan.is_popular
                      ? "border-2 border-[#f58220] shadow-xl shadow-orange-500/10"
                      : "border border-slate-200/80 shadow-md"
                  } bg-white hover:bg-[#283548] hover:border-[#f58220] hover:shadow-2xl hover:shadow-orange-500/25 hover:-translate-y-2`}
                >
                  {/* Popular Badge */}
                  {plan.is_popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
                      <span className="inline-block bg-[#f58220] text-white text-[11px] font-extrabold tracking-[0.16em] uppercase px-5 py-1 rounded-full shadow-md">
                        MOST POPULAR
                      </span>
                    </div>
                  )}

                  {/* Card Header */}
                  <div className="p-6 sm:p-7 rounded-t-[28px] border-b border-slate-100/50 group-hover:border-white/10 relative overflow-hidden transition-colors">
                    <div className="text-center pt-2">
                      <div className="text-xs font-black text-[#f58220] group-hover:text-white tracking-[0.2em] uppercase mb-2 transition-colors">
                        {plan.devices_count} DEVICE{plan.devices_count > 1 ? "S" : ""} PLAN
                      </div>

                      <h3 className="text-2xl font-black text-[#101e2e] group-hover:text-white mb-2 transition-colors">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-slate-500 group-hover:text-white/80 leading-relaxed min-h-[42px] transition-colors">
                        {plan.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Body / Pricing */}
                  <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between space-y-6">
                    <div>
                      <div className="text-center my-2">
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-2xl font-black text-[#f58220] group-hover:text-white transition-colors">
                            $
                          </span>
                          <span className="text-4xl sm:text-[44px] font-black tracking-tight text-[#101e2e] group-hover:text-white transition-colors">
                            {priceParts[0]}
                          </span>
                          <span className="text-xl font-bold text-slate-600 group-hover:text-white transition-colors">
                            .{priceParts[1]}
                          </span>
                          <span className="text-sm font-semibold text-slate-500 group-hover:text-white/80 ml-0.5 transition-colors">
                            /mo
                          </span>
                        </div>
                      </div>

                      {plan.trial_days && plan.trial_days > 0 && (
                        <div className="text-center mt-2 mb-1">
                          <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 group-hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 group-hover:text-emerald-300 font-extrabold text-[10px] uppercase tracking-wider transition-colors">
                            🎁 {plan.trial_days} Days Free Trial Included
                          </span>
                        </div>
                      )}

                      {/* Features Bullet List */}
                      {plan.features && plan.features.length > 0 && (
                        <div className="space-y-2 pt-4 border-t border-slate-100 group-hover:border-white/10">
                          {plan.features.map((feat, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-600 group-hover:text-slate-200 transition-colors">
                              <span className="text-[#f58220] group-hover:text-emerald-400 font-bold">✓</span>
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add to Cart Button */}
                    <div>
                      <button
                        onClick={() => handleCartAdd(plan)}
                        className="w-full py-3.5 px-4 rounded-xl bg-[#212c3d] group-hover:bg-[#f58220] group-hover:hover:bg-[#e06d10] text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-md transition-all transform active:scale-95 cursor-pointer"
                      >
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                        <span>ADD TO CART</span>
                      </button>

                      <div className="text-center text-[10px] text-slate-400 group-hover:text-white/60 font-semibold tracking-widest uppercase mt-3 transition-colors">
                        INSTANT ACTIVATION
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
