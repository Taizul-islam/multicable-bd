"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import CartDrawer from "@/components/CartDrawer";
import { getCurrentUser, UserProfile } from "@/utils/googleAuth";
import {
  getCartItems,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  updateCartAppCount,
  CartItem,
} from "@/utils/cartStorage";
import {
  fetchContactInfo,
  ContactInfoSettings,
  INITIAL_MOCK_CONTACT_INFO,
} from "@/utils/adminApi";

interface NavbarProps {
  cartCount?: number;
  isScrolled?: boolean;
}

export default function Navbar({ cartCount = 0, isScrolled = false }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfoSettings>(INITIAL_MOCK_CONTACT_INFO);

  const activePhone = contactInfo.phone_1 || contactInfo.phone_2;
  const cleanPhone = activePhone ? activePhone.replace(/[^0-9+]/g, "") : "";

  useEffect(() => {
    const checkUserAndCart = async () => {
      const activeUser = getCurrentUser();
      setUser(activeUser);
      setItems(getCartItems());
      const info = await fetchContactInfo();
      if (info) setContactInfo(info);
    };

    checkUserAndCart();

    const handleOpenCart = () => {
      setItems(getCartItems());
      setIsCartOpen(true);
    };

    window.addEventListener("storage", checkUserAndCart);
    window.addEventListener("tbox_auth_change", checkUserAndCart);
    window.addEventListener("tbox_cart_change", checkUserAndCart);
    window.addEventListener("tbox_open_cart", handleOpenCart);

    return () => {
      window.removeEventListener("storage", checkUserAndCart);
      window.removeEventListener("tbox_auth_change", checkUserAndCart);
      window.removeEventListener("tbox_cart_change", checkUserAndCart);
      window.removeEventListener("tbox_open_cart", handleOpenCart);
    };
  }, [pathname]);

  const handleAddToCart = (newItem: Omit<CartItem, "quantity">) => {
    const updated = addToCart(newItem);
    setItems(updated);
  };

  const handleRemoveFromCart = (id: string) => {
    const updated = removeFromCart(id);
    setItems(updated);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    const updated = updateCartQuantity(id, delta);
    setItems(updated);
  };

  const handleUpdateAppCount = (id: string, delta: number) => {
    const updated = updateCartAppCount(id, delta);
    setItems(updated);
  };

  const totalCartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <nav
        className={`relative z-30 transition-all duration-300 ${
          isScrolled
            ? "bg-white shadow-md border-b border-slate-200/80 text-slate-900 py-0"
            : "bg-[#0e1724]/75 backdrop-blur-md border-b border-white/10 text-white"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <BrandLogo isDark={!isScrolled} />

            {/* Desktop Navigation Links */}
            <div
              className={`hidden lg:flex items-center gap-7 text-[12px] font-bold tracking-[0.14em] uppercase transition-colors ${
                isScrolled ? "text-slate-800" : "text-white/90"
              }`}
            >
              <Link href="/" className="hover:text-[#f58220] transition-colors py-6">
                HOME
              </Link>
              <Link href="/about" className="hover:text-[#f58220] transition-colors py-6">
                ABOUT
              </Link>
              <Link href="/packages" className="hover:text-[#f58220] transition-colors py-6">
                PACKAGES
              </Link>

              {/* FEATURES Dropdown Menu */}
              <div className="relative group py-6">
                <div className="flex items-center gap-1 cursor-pointer hover:text-[#f58220] transition-colors">
                  <span>FEATURES</span>
                  <svg
                    className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                {/* FEATURES Animated Dropdown Card */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 min-w-[210px] opacity-0 scale-95 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 ease-out">
                  {/* Top Caret Pointer */}
                  <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#f58220] rotate-45 rounded-xs z-10 shadow-sm" />

                  {/* Dropdown Container */}
                  <div className="relative z-20 rounded-2xl bg-[#fafafa] border border-slate-200/80 shadow-2xl p-2.5 space-y-1 text-slate-800">
                    <Link
                      href="/devices"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-orange-50/80 text-[#f58220] font-bold text-xs tracking-normal hover:bg-orange-100/80 transition-colors"
                    >
                      <span className="text-[#f58220] font-extrabold text-sm">›</span>
                      <span>Compatibility</span>
                    </Link>
                    <Link
                      href="/channels"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>Channels</span>
                    </Link>
                    <Link
                      href="/movies-and-series"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>Movies &amp; Series</span>
                    </Link>
                  </div>
                </div>
              </div>

              <Link href="/blog" className="hover:text-[#f58220] transition-colors py-6">
                BLOG
              </Link>

              {/* SUPPORT Dropdown Menu */}
              <div className="relative group py-6">
                <div className="flex items-center gap-1 cursor-pointer hover:text-[#f58220] transition-colors">
                  <span>SUPPORT</span>
                  <svg
                    className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>

                {/* SUPPORT Animated Dropdown Card */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50 min-w-[210px] opacity-0 scale-95 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 ease-out">
                  {/* Top Caret Pointer */}
                  <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#f58220] rotate-45 rounded-xs z-10 shadow-sm" />

                  {/* Dropdown Container */}
                  <div className="relative z-20 rounded-2xl bg-[#fafafa] border border-slate-200/80 shadow-2xl p-2.5 space-y-1 text-slate-800">
                    <Link
                      href="/packages"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>Renew Subscription</span>
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>Store Locations</span>
                    </Link>
                    <Link
                      href="/faq"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>FAQ</span>
                    </Link>
                    <Link
                      href="/packages"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>Price &amp; Charges</span>
                    </Link>
                    <Link
                      href="/download-app"
                      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-slate-700 font-semibold hover:text-[#f58220] hover:bg-slate-100/80 transition-colors text-xs tracking-normal"
                    >
                      <span>App Download</span>
                    </Link>
                  </div>
                </div>
              </div>

              <Link href="/contact" className="hover:text-[#f58220] transition-colors py-6">
                CONTACT US
              </Link>
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="Shopping Cart"
                className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  isScrolled
                    ? "bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800"
                    : "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#f58220] text-white text-[9px] font-bold flex items-center justify-center shadow">
                  {totalCartCount}
                </span>
              </button>

              {/* Dynamic User Profile / Account Button */}
              <Link
                href={user ? (user.is_admin ? "https://adminmedia.proyazan.com" : "/dashboard") : "/login"}
                aria-label="User Account"
                className={`relative w-10 h-10 rounded-full flex items-center justify-center overflow-hidden transition-all border ${
                  user
                    ? "border-[#f58220] ring-2 ring-[#f58220]/20"
                    : isScrolled
                    ? "bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800"
                    : "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                }`}
              >
                {user?.picture ? (
                  <Image
                    src={user.picture}
                    alt={user.name}
                    fill
                    unoptimized
                    sizes="40px"
                    className="object-cover rounded-full"
                  />
                ) : user?.name ? (
                  <span className="font-extrabold text-sm text-[#f58220]">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                )}
              </Link>

              {/* Phone CTA Button */}
              {activePhone ? (
                <a
                  href={`tel:${cleanPhone}`}
                  className="hidden sm:inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white text-xs sm:text-sm font-bold shadow-lg shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span>{activePhone}</span>
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="hidden sm:inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#f58220] to-[#f37321] hover:from-[#f97316] hover:to-[#ea580c] text-white text-xs sm:text-sm font-bold shadow-lg shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <span>Contact Us</span>
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden p-2 rounded-lg transition-colors ${
                  isScrolled ? "bg-slate-100 text-slate-800" : "bg-[#f58220] text-white"
                }`}
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div
              className={`lg:hidden border-t py-4 px-2 space-y-2 backdrop-blur-md ${
                isScrolled
                  ? "bg-white border-slate-200 text-slate-900"
                  : "bg-[#0c1420]/95 border-white/10 text-white"
              }`}
            >
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-slate-100/20"
              >
                HOME
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-slate-100/20"
              >
                ABOUT
              </Link>
              <Link
                href="/packages"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-slate-100/20"
              >
                PACKAGES
              </Link>

              {/* Mobile FEATURES Group */}
              <div className="px-3 py-2 font-semibold text-sm">
                <div className="text-[#f58220] font-bold text-xs uppercase tracking-wider mb-1">
                  FEATURES
                </div>
                <div className="pl-3 space-y-1.5 pt-1">
                  <Link
                    href="/devices"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Compatibility
                  </Link>
                  <Link
                    href="/channels"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Channels
                  </Link>
                  <Link
                    href="/movies-and-series"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Movies &amp; Series
                  </Link>
                </div>
              </div>

              <Link
                href="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-slate-100/20"
              >
                BLOG
              </Link>

              {/* Mobile SUPPORT Group */}
              <div className="px-3 py-2 font-semibold text-sm">
                <div className="text-[#f58220] font-bold text-xs uppercase tracking-wider mb-1">
                  SUPPORT
                </div>
                <div className="pl-3 space-y-1.5 pt-1">
                  <Link
                    href="/packages"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Renew Subscription
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Store Locations
                  </Link>
                  <Link
                    href="/faq"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › FAQ
                  </Link>
                  <Link
                    href="/packages"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › Price &amp; Charges
                  </Link>
                  <Link
                    href="/download-app"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-xs font-medium hover:text-[#f58220]"
                  >
                    › App Download
                  </Link>
                </div>
              </div>

              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-semibold hover:bg-slate-100/20"
              >
                CONTACT US
              </Link>
              <div className="pt-2">
                {activePhone ? (
                  <a
                    href={`tel:${cleanPhone}`}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#f58220] text-white font-bold text-sm shadow"
                  >
                    <span>Call: {activePhone}</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#f58220] text-white font-bold text-sm shadow"
                  >
                    <span>Contact Support</span>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Slide-over Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={items}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateAppCount={handleUpdateAppCount}
      />
    </>
  );
}
