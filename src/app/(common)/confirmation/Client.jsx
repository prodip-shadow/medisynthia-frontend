'use client';

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PrivateRoute from "@/components/PrivateRoute";
import axiosClient from "@/api/axiosClient";
import { CheckCircle, Package, MapPin, CreditCard, Calendar, Truck, Clock, ArrowRight } from "lucide-react";

export default function ConfirmationClient() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(30);
  const [orderDetails, setOrderDetails] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("confirmation_order_details");
      if (stored) {
        try {
          setOrderDetails(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, []);

  useEffect(() => {
    if (!orderDetails) return;
    setCountdown(30);
    const timer = setTimeout(() => {
      router.replace("/profile?tab=orders");
    }, 30000);

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(countdownInterval);
    };
  }, [router, orderDetails]);

  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
          <button
            onClick={() => router.push(token ? "/profile?tab=orders" : "/")}
            className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            {token ? "Go to My Orders" : "Back to Home"}
          </button>
        </div>
      </div>
    );
  }

  const { orderId, totalAmount, shippingAddress, paymentMethod, items } = orderDetails;
  const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

  return (
    <div className="pt-[var(--navbar-height)] min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 py-6 md:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 bg-emerald-100 rounded-full mb-4 md:mb-6 animate-bounce">
              <CheckCircle className="w-12 h-12 md:w-14 md:h-14 text-emerald-600" />
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">
              Order Confirmed!
            </h1>
            <p className="text-gray-600 text-sm md:text-base max-w-md mx-auto">
              Thank you for shopping with MediSynthia. Your order has been placed successfully.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-xs md:text-sm font-medium">
              <Clock className="w-4 h-4" />
              Auto-redirecting to orders in {countdown}s
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-6 md:mb-8">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 md:p-8 text-white">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-emerald-100 text-xs md:text-sm uppercase tracking-wider font-semibold">Order Number</p>
                  <h2 className="text-xl md:text-2xl font-bold mt-1 font-mono">{orderId}</h2>
                </div>
                <div className="md:text-right">
                  <p className="text-emerald-100 text-xs md:text-sm uppercase tracking-wider font-semibold">Total Amount</p>
                  <p className="text-2xl md:text-3xl font-bold mt-1">৳{totalAmount?.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-6 md:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1">Shipping Address</h3>
                    {shippingAddress ? (
                      <p className="text-gray-600 text-xs md:text-sm leading-relaxed">
                        {shippingAddress.street}<br />
                        {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode || shippingAddress.postalCode}<br />
                        {shippingAddress.country || "Bangladesh"}
                      </p>
                    ) : (
                      <p className="text-gray-500 text-xs md:text-sm">Address details unavailable</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1">Payment Method</h3>
                    <p className="text-gray-600 text-xs md:text-sm capitalize">
                      {paymentMethod?.replace(/_/g, ' ') || "Cash on Delivery"}
                    </p>
                    <span className="inline-block mt-2 px-2.5 py-1 bg-amber-50 text-amber-700 text-xs rounded-md font-medium">
                      Pay upon delivery
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 text-base md:text-lg mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-emerald-600" />
                  Order Items ({items?.length || 0})
                </h3>

                <div className="space-y-3">
                  {items && items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 md:p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image?.startsWith('http') ? item.image : `${BACKEND_URL}${item.image}`}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-white"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" fill="%23f3f4f6"/><text x="50%" y="50%" text-anchor="middle" fill="%239ca3af" font-size="10" dy=".3em">Item</text></svg>';
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-gray-800 text-sm truncate">{item.name}</h4>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} × ৳{item.price}</p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-800 text-sm md:text-base flex-shrink-0 pl-2">
                        ৳{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => router.push(`/order/${orderId}`)}
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              Track Order Status
              <ArrowRight className="w-4 h-4" />
            </button>
            {token && (
              <button
                onClick={() => router.push("/profile?tab=orders")}
                className="w-full sm:w-auto px-6 py-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition font-semibold text-sm flex items-center justify-center gap-2"
              >
                View Order History
              </button>
            )}
            <button
              onClick={() => router.push("/")}
              className="w-full sm:w-auto px-6 py-3.5 bg-white text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition font-semibold text-sm flex items-center justify-center"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
  );
}
