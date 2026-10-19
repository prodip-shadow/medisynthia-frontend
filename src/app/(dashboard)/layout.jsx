'use client';

import React from "react";
import Link from "next/link";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import {
  Building2,
  Store,
  ArrowLeft,
  LogOut,
  ShieldCheck,
  Bell,
  HelpCircle,
} from "lucide-react";

function DashboardHeader() {
  const { user, isRetailer, retailerData, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Branding & Store Info */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group" title="Return to MediSynthia Store">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
              M
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-black tracking-tight text-gray-900 block leading-tight">
                Medi<span className="text-emerald-600">Synthia</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 block -mt-0.5">
                Pharmacy Partner
              </span>
            </div>
          </Link>

          <div className="h-6 w-px bg-gray-200 mx-1 hidden sm:block" />

          {/* Store Name Badge */}
          {retailerData ? (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-lg text-xs font-semibold">
              <Store className="w-3.5 h-3.5 text-emerald-600" />
              <span className="truncate max-w-[150px] sm:max-w-[220px]">
                {retailerData.storeName || "My Pharmacy"}
              </span>
              {retailerData.verificationStatus === "approved" && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 ml-0.5" title="Verified Store" />
              )}
            </div>
          ) : (
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
              Retailer Portal
            </span>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-emerald-700 text-xs font-semibold transition"
            title="Go to main e-commerce website"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Main Store</span>
          </Link>

          {user && (
            <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
              <Link href="/profile" title="View Profile" className="flex items-center gap-2 hover:opacity-80 transition">
                <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center justify-center">
                  {user.username?.charAt(0).toUpperCase() || "P"}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-gray-900 leading-none truncate max-w-[120px]">
                    {user.username || "Pharmacist"}
                  </p>
                  <p className="text-[10px] text-gray-500 capitalize leading-none mt-0.5">
                    {retailerData?.sellerType || "Retailer"}
                  </p>
                </div>
              </Link>

              <button
                onClick={logout}
                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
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
        <div className="min-h-screen bg-slate-50 flex flex-col text-gray-900 antialiased">
          <Toaster position="top-right" reverseOrder={false} />
          <DashboardHeader />
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </main>
          <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-500">
            MediSynthia Pharmacy & Retailer B2B Network © {new Date().getFullYear()} • All Rights Reserved
          </footer>
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
