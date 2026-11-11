"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser, UserProfile } from "@/utils/googleAuth";

export type SidebarTab =
  | "dashboard"
  | "profile-info"
  | "subscriptions"
  | "payment-history"
  | "security";

interface UserSidebarProps {
  activeItem: SidebarTab;
  onLogoutClick: () => void;
}

export default function UserSidebar({ activeItem, onLogoutClick }: UserSidebarProps) {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const loadUser = () => {
      const activeUser = getCurrentUser();
      setUser(activeUser);
    };

    loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("tbox_auth_change", loadUser);

    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("tbox_auth_change", loadUser);
    };
  }, []);

  const navItems: { id: SidebarTab; label: string; href: string; icon: React.ReactNode }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <svg
          className={`w-4 h-4 ${activeItem === "dashboard" ? "text-[#f58220]" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
          />
        </svg>
      ),
    },
    {
      id: "profile-info",
      label: "Profile Info",
      href: "/profile-info",
      icon: (
        <svg
          className={`w-4 h-4 ${activeItem === "profile-info" ? "text-[#f58220]" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
    },
    {
      id: "subscriptions",
      label: "My Subscriptions",
      href: "/subscriptions",
      icon: (
        <svg
          className={`w-4 h-4 ${activeItem === "subscriptions" ? "text-[#f58220]" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      id: "payment-history",
      label: "Payment History",
      href: "/payment-history",
      icon: (
        <svg
          className={`w-4 h-4 ${activeItem === "payment-history" ? "text-[#f58220]" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      id: "security",
      label: "Security",
      href: "/security",
      icon: (
        <svg
          className={`w-4 h-4 ${activeItem === "security" ? "text-[#f58220]" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 space-y-6 text-slate-800">
      {/* User Avatar & Info */}
      <div className="text-center pt-2">
        <div className="relative inline-block">
          {user?.picture ? (
            <div className="w-20 h-20 rounded-full overflow-hidden mx-auto border-2 border-white shadow-md relative">
              <Image
                src={user.picture}
                alt={user.name || "User Profile Picture"}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-orange-100 text-[#f58220] flex items-center justify-center font-black text-2xl mx-auto shadow-inner border-2 border-white">
              {user?.name ? (
                <span>{user.name.charAt(0).toUpperCase()}</span>
              ) : (
                <svg className="w-10 h-10 fill-current text-[#f58220]" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          )}
          {/* Online Dot */}
          <span
            className={`absolute bottom-0 right-1 w-4 h-4 border-2 border-white rounded-full shadow-sm ${
              user ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        </div>

        <h2 className="font-extrabold text-[#101e2e] text-lg mt-3">
          {user?.name || "Guest User"}
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">
          {user?.email || "NOT LOGGED IN"}
        </span>
      </div>

      {/* Sidebar Navigation Items */}
      <div className="space-y-1.5 pt-2">
        {navItems.map((item) => {
          const isActive = activeItem === item.id;
          if (isActive) {
            return (
              <div
                key={item.id}
                className="w-full px-5 py-3.5 rounded-2xl flex items-center gap-3 bg-[#2b384c] text-white shadow-md font-bold text-xs uppercase tracking-wider"
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="w-full px-5 py-3.5 rounded-2xl flex items-center gap-3 font-semibold text-xs text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition-all cursor-pointer"
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Logout Button */}
      <div className="pt-2">
        <button
          onClick={onLogoutClick}
          className="w-full py-3 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-500 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span>LOGOUT ACCOUNT</span>
        </button>
      </div>
    </div>
  );
}
