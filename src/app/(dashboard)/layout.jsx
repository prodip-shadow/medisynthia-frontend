'use client';

import React from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import {
  Store,
  ArrowLeft,
  LogOut,
  ShieldCheck,
} from "lucide-react";

function DashboardHeader() {
  const { user, retailerData, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#111827]/[0.08]">
      <div className="w-full max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 h-16 flex items-center justify-between gap-4">
        {/* Left: Wordmark & Store Context */}
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className="flex flex-col shrink-0 transition-opacity duration-150 hover:opacity-80"
            title="Return to MediSynthia Store"
          >
            <span className="text-lg font-semibold tracking-tight text-[#111827] leading-none">
              Medi<span className="text-[#047857]">Synthia</span>
            </span>
            <span className="text-[11px] font-normal text-[#6b7487] leading-none mt-1">
              Pharmacy partner
            </span>
          </Link>

          <div className="h-5 w-px bg-[#111827]/[0.08] hidden sm:block shrink-0" />

          {/* Store Name Pill */}
          {retailerData ? (
            <div className="flex items-center gap-2 bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827] px-3 py-1.5 rounded-[8px] text-xs font-medium min-w-0">
              <Store className="w-4 h-4 text-[#4b5565] shrink-0" strokeWidth={1.5} />
              <span className="truncate max-w-[140px] sm:max-w-[240px]">
                {retailerData.storeName || "My Pharmacy"}
              </span>
              {retailerData.verificationStatus === "approved" && (
                <ShieldCheck
                  className="w-4 h-4 text-[#047857] shrink-0"
                  strokeWidth={1.5}
                  title="Verified Store"
                />
              )}
            </div>
          ) : (
            <span className="text-xs font-medium text-[#4b5565] bg-[#f5f7fa] border border-[#111827]/[0.08] px-3 py-1.5 rounded-[8px]">
              Retailer portal
            </span>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-[8px] border border-[#111827]/[0.12] bg-white text-[#111827] hover:bg-[#f5f7fa] text-xs font-medium transition-colors duration-150 whitespace-nowrap"
            title="Go to main e-commerce website"
          >
            <ArrowLeft className="w-4 h-4 text-[#4b5565]" strokeWidth={1.5} />
            <span className="hidden sm:inline">Main store</span>
          </Link>

          {user && (
            <div className="flex items-center gap-2 pl-3 border-l border-[#111827]/[0.08]">
              <Link
                href="/profile"
                title="View Profile"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity duration-150"
              >
                <div className="w-8 h-8 rounded-full bg-[#eceff4] border border-[#111827]/[0.08] text-[#111827] font-medium text-xs flex items-center justify-center">
                  {user.username?.charAt(0).toUpperCase() || "P"}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-medium text-[#111827] leading-none truncate max-w-[130px]">
                    {user.username || "Pharmacist"}
                  </p>
                  <p className="text-[11px] text-[#6b7487] capitalize leading-none mt-1">
                    {retailerData?.sellerType || "Retailer"}
                  </p>
                </div>
              </Link>

              <button
                onClick={logout}
                className="p-2 text-[#4b5565] hover:text-red-700 hover:bg-red-50 rounded-[8px] transition-colors duration-150"
                title="Logout"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-[#f5f7fa] flex flex-col text-[#111827] antialiased">
          <Toaster position="top-right" reverseOrder={false} />
          <DashboardHeader />
          <main className="flex-1 w-full max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 py-6">
            {children}
          </main>
          <footer className="bg-white border-t border-[#111827]/[0.08] py-4 px-4 text-center text-xs text-[#6b7487]">
            MediSynthia Pharmacy &amp; Retailer B2B Network © {new Date().getFullYear()}
          </footer>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
