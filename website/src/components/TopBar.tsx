"use client";

import { useState, useEffect } from "react";
import {
  fetchAdminCoupons,
  fetchContactInfo,
  AdminCoupon,
  ContactInfoSettings,
  INITIAL_MOCK_CONTACT_INFO,
} from "@/utils/adminApi";

export default function TopBar() {
  const [activeCoupon, setActiveCoupon] = useState<AdminCoupon>({
    id: 1,
    code: "MULTICABLE20",
    discount_type: "percent",
    discount_amount: 20,
    label: "20% OFF",
    is_active: true,
    usage_count: 142,
  });

  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);

  useEffect(() => {
    const loadTopBarData = async () => {
      const [coupons, info] = await Promise.all([
        fetchAdminCoupons(),
        fetchContactInfo(),
      ]);

      const active = coupons.find((c) => c.is_active);
      if (active) {
        setActiveCoupon(active);
      }
      if (info) {
        setContactInfo(info);
      }
    };

    loadTopBarData();
  }, []);

  const formatDiscountLabel = (coupon: AdminCoupon) => {
    if (coupon.discount_type === "percent") {
      return `FOR ${coupon.discount_amount}% OFF!`;
    }
    return `FOR $${coupon.discount_amount.toFixed(2)} OFF!`;
  };

  const displayEmail = (contactInfo.email_1 || "INFO@MULTICABLEBD.COM").toUpperCase();
  const displayAddress = contactInfo.address || "1100 Dhaka Division";

  return (
    <div className="bg-[#f58220] text-white text-[11px] font-bold tracking-[0.15em] uppercase border-b border-orange-600/30 shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-y-2">
        {/* Left Info Group */}
        <div className="flex items-center flex-wrap gap-6 sm:gap-8">
          <a
            href={`mailto:${displayEmail}`}
            className="flex items-center gap-2 hover:text-white/80 transition-colors"
          >
            <svg
              className="w-3.5 h-3.5 text-white/90"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <span>{displayEmail}</span>
          </a>

          {/* Dynamic Active Promo Code Banner Notice */}
          <div className="hidden sm:flex items-center gap-1.5 bg-black/20 px-3 py-0.5 rounded-full text-white text-[10px] font-extrabold tracking-wider">
            <span>🎉 USE PROMO CODE</span>
            <span className="bg-white text-[#f58220] px-1.5 py-0.2 rounded font-black">
              {activeCoupon.code}
            </span>
            <span>{formatDiscountLabel(activeCoupon)}</span>
          </div>
        </div>

        {/* Right Info Group */}
        <div className="flex items-center gap-2">
          <svg
            className="w-3.5 h-3.5 text-white/90"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span>{displayAddress}</span>
        </div>
      </div>
    </div>
  );
}
