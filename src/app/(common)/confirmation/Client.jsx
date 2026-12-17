'use client';

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import {
  CheckCircle,
  Package,
  MapPin,
  CreditCard,
  Clock,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export default function ConfirmationClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countdown, setCountdown] = useState(30);
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retryingPayment, setRetryingPayment] = useState(false);
  const [guestPhoneInput, setGuestPhoneInput] = useState("");
  const { isAuthenticated: hasToken } = useAuth();

  const paramOrderId = searchParams?.get("orderId");
  const paymentStatusParam = searchParams?.get("payment");
  const reasonParam = searchParams?.get("reason");
  const messageParam = searchParams?.get("message");

  const isPaymentError = paymentStatusParam === "error";
  const isPaymentCancelled = paymentStatusParam === "cancelled";
  const isPaymentFailedParam = paymentStatusParam === "failed";
  const isPaymentIssue =
    isPaymentError ||
    isPaymentCancelled ||
    isPaymentFailedParam ||
    orderDetails?.paymentStatus === "failed";

  useEffect(() => {
    let cancelled = false;
    const loadDetails = async () => {
      // 1. Try sessionStorage first
      let storedDetails = null;
      if (typeof window !== "undefined") {
        const stored = sessionStorage.getItem("confirmation_order_details");
        if (stored) {
          try {
            storedDetails = JSON.parse(stored);
            if (!cancelled) {
              setOrderDetails(storedDetails);
              if (storedDetails?.guestPhone) {
                setGuestPhoneInput(storedDetails.guestPhone);
              }
            }
          } catch (e) {}
        }
      }

      // 2. If orderId is in URL, fetch latest status from backend and merge safely
      if (paramOrderId) {
        try {
          const res = await axiosClient.get(`/order/track/${paramOrderId}`);
          if (!cancelled && res.data?.success && res.data.order) {
            const ord = res.data.order;
            setOrderDetails((prev) => {
              const base = prev || storedDetails || {};
              const hasTrackAddress = Boolean(
                ord.shippingAddress &&
                  (ord.shippingAddress.street || ord.shippingAddress.city || ord.shippingAddress.state)
              );
              const mergedAddress = hasTrackAddress
                ? { ...(base.shippingAddress || {}), ...ord.shippingAddress }
                : base.shippingAddress;

              const mergedItems =
                Array.isArray(ord.items) && ord.items.length > 0
                  ? ord.items.map((item, idx) => {
                      const prevItem =
                        base.items?.find(
                          (p) =>
                            (p.productId && item.productId && String(p.productId) === String(item.productId)) ||
                            p.name === item.name
                        ) || base.items?.[idx];
                      return {
                        ...(prevItem || {}),
                        ...item,
                        image: item.image || prevItem?.image || "",
                      };
                    })
                  : base.items || [];

              const resolvedGuestPhone =
                ord.guestInfo?.phone || ord.guestPhone || base.guestPhone || "";
              if (resolvedGuestPhone) {
                setGuestPhoneInput((curr) => curr || resolvedGuestPhone);
              }

              return {
                ...base,
                orderId: ord.orderId || base.orderId,
                orderStatus: ord.orderStatus ?? base.orderStatus,
                totalAmount: ord.totalAmount ?? base.totalAmount,
                shippingAddress: mergedAddress,
                paymentMethod: ord.paymentMethod || base.paymentMethod,
                paymentStatus: ord.paymentStatus || base.paymentStatus,
                transactionId: ord.transactionId || ord.bankTranId || base.transactionId,
                items: mergedItems,
                isGuest: ord.isGuestOrder ?? base.isGuest,
                guestPhone: resolvedGuestPhone || undefined,
                prescriptionVerificationStatus:
                  ord.prescriptionVerificationStatus ?? base.prescriptionVerificationStatus,
                requiresPrescriptionVerification:
                  ord.requiresPrescriptionVerification ?? base.requiresPrescriptionVerification,
              };
            });
          }
        } catch (fetchErr) {
          console.warn("Could not fetch order from track endpoint:", fetchErr);
        }
      }
      if (!cancelled) {
        setLoading(false);
      }
    };

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [paramOrderId]);

  const canPayOnline = Boolean(
    orderDetails &&
      orderDetails.paymentMethod &&
      orderDetails.paymentMethod !== "cash_on_delivery" &&
      orderDetails.paymentStatus !== "completed" &&
      orderDetails.orderStatus !== "Cancelled" &&
      orderDetails.prescriptionVerificationStatus !== "pending" &&
      orderDetails.prescriptionVerificationStatus !== "rejected"
  );

  useEffect(() => {
    if (!orderDetails || isPaymentIssue || canPayOnline) return;
    const timer = setTimeout(() => {
      router.replace(hasToken ? "/profile?tab=orders" : "/");
    }, 30000);

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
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
  }, [router, orderDetails, isPaymentIssue, canPayOnline, hasToken]);

  const isGuestOrder = Boolean(orderDetails?.isGuest || orderDetails?.isGuestOrder || !hasToken);
  const resolvedGuestPhone = (
    guestPhoneInput ||
    orderDetails?.guestPhone ||
    orderDetails?.shippingAddress?.phone ||
    ""
  ).trim();

  const handleRetryPayment = async () => {
    const targetOrderId = orderDetails?.orderId || paramOrderId;
    if (!targetOrderId) {
      toast.error("Order ID not found for payment retry");
      return;
    }

    if (isGuestOrder && !resolvedGuestPhone) {
      toast.error("Please enter your guest mobile number to continue payment.");
      return;
    }

    try {
      setRetryingPayment(true);
      const payload = isGuestOrder ? { phone: resolvedGuestPhone } : {};
      const res = await axiosClient.post(`/payment/sslcommerz/init/${targetOrderId}`, payload);
      if (res.data?.success && res.data.paymentUrl) {
        toast.success("Redirecting to SSLCOMMERZ...");
        window.location.href = res.data.paymentUrl;
      } else {
        toast.error(res.data?.message || "Failed to initialize SSLCOMMERZ gateway");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment initialization failed. Please try again.");
    } finally {
      setRetryingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          {isPaymentIssue ? (
            <>
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                {isPaymentError
                  ? "Payment Error"
                  : isPaymentCancelled
                  ? "Payment Cancelled"
                  : "Payment Failed"}
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                {messageParam ||
                  reasonParam ||
                  "We could not complete your payment. Please check your order history or try again."}
              </p>
            </>
          ) : (
            <>
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Order Confirmed!</h2>
              <p className="text-gray-500 text-sm mb-6">
                Your order has been recorded. You can view it anytime in your order history.
              </p>
            </>
          )}
          <div className="flex flex-col gap-3">
            {isPaymentIssue && paramOrderId && (
              <>
                {!hasToken && (
                  <input
                    type="tel"
                    value={guestPhoneInput}
                    onChange={(e) => setGuestPhoneInput(e.target.value)}
                    placeholder="Guest mobile number (01XXXXXXXXX)"
                    className="w-full h-10 px-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                )}
                <button
                  onClick={handleRetryPayment}
                  disabled={retryingPayment}
                  className="w-full py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition font-medium text-sm"
                >
                  {retryingPayment ? "Connecting..." : "Retry Payment"}
                </button>
              </>
            )}
            {hasToken ? (
              <button
                onClick={() => router.push("/profile?tab=orders")}
                className="w-full py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition font-medium text-sm"
              >
                Go to My Orders
              </button>
            ) : (
              <button
                onClick={() => router.push("/")}
                className="w-full py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition font-medium text-sm"
              >
                Back to Home
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { orderId, totalAmount, shippingAddress, paymentMethod, paymentStatus, transactionId, items } = orderDetails;
  const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

  const isPaymentSuccess = !isPaymentIssue && (paymentStatus === "completed" || paymentStatusParam === "success");
  const isPaymentFailed = isPaymentIssue;
  const rxStatus = orderDetails?.prescriptionVerificationStatus;
  const isPendingRx =
    rxStatus === "pending" ||
    (!rxStatus && orderDetails?.requiresPrescriptionVerification === true);
  const failureTitle = isPaymentError
    ? "Payment Processing Error"
    : isPaymentCancelled
    ? "Online Payment Cancelled"
    : "Online Payment Failed";
  const failureDescription =
    messageParam ||
    reasonParam ||
    `Your order #${orderId} is saved as pending. You can retry paying now via SSLCOMMERZ.`;

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Payment Status Notification Banner */}
        {isPaymentFailed && canPayOnline ? (
          <div className="mb-6 p-4 rounded-[12px] bg-[#fef2f2] border border-[#dc2626]/20 text-[#991b1b] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <XCircle className="w-5 h-5 text-[#dc2626] shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.75} />
              <div>
                <h3 className="font-semibold text-[14px]">{failureTitle}</h3>
                <p className="text-[12.5px] text-[#b91c1c] mt-0.5">
                  {failureDescription}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {isGuestOrder && !orderDetails?.guestPhone && (
                <input
                  type="tel"
                  value={guestPhoneInput}
                  onChange={(e) => setGuestPhoneInput(e.target.value)}
                  placeholder="Mobile (01XXXXXXXXX)"
                  className="h-9 px-3 bg-white border border-[#dc2626]/30 rounded-[8px] text-[13px] text-[#111827] outline-none focus:border-[#047857]"
                />
              )}
              <button
                onClick={handleRetryPayment}
                disabled={retryingPayment}
                className="h-9 px-4 bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-[8px] text-[13px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retryingPayment ? "animate-spin" : ""}`} />
                {retryingPayment ? "Connecting..." : "Retry Payment"}
              </button>
            </div>
          </div>
        ) : isPendingRx ? (
          <div className="mb-6 p-4 rounded-[12px] bg-[#fffbeb] border border-[#d97706]/25 text-[#92400e] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#d97706] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h3 className="font-semibold text-[14px]">Awaiting Pharmacist Prescription Verification</h3>
              <p className="text-[12.5px] text-[#b45309] mt-0.5">
                Your order includes prescription-required medicine and is currently awaiting pharmacist verification before payment and dispatch.
              </p>
            </div>
          </div>
        ) : canPayOnline ? (
          <div className="mb-6 p-4 rounded-[12px] bg-[#eff6ff] border border-[#2563eb]/20 text-[#1e3a8a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <CreditCard className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.75} />
              <div>
                <h3 className="font-semibold text-[14px]">Online Payment Pending</h3>
                <p className="text-[12.5px] text-[#1d4ed8] mt-0.5">
                  Complete your SSLCOMMERZ payment to confirm and dispatch order #{orderId}.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {isGuestOrder && !orderDetails?.guestPhone && (
                <input
                  type="tel"
                  value={guestPhoneInput}
                  onChange={(e) => setGuestPhoneInput(e.target.value)}
                  placeholder="Mobile (01XXXXXXXXX)"
                  className="h-9 px-3 bg-white border border-[#2563eb]/30 rounded-[8px] text-[13px] text-[#111827] outline-none focus:border-[#047857]"
                />
              )}
              <button
                onClick={handleRetryPayment}
                disabled={retryingPayment}
                className="h-9 px-4 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 cursor-pointer shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5" />
                {retryingPayment ? "Connecting..." : "Pay Now"}
              </button>
            </div>
          </div>
        ) : isPaymentSuccess ? (
          <div className="mb-6 p-4 rounded-[12px] bg-[#ecfdf5] border border-[#047857]/20 text-[#065f46] flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#047857] shrink-0" strokeWidth={1.75} />
            <div>
              <h3 className="font-semibold text-[14px]">Payment Verified via SSLCOMMERZ</h3>
              <p className="text-[12.5px] text-[#047857] mt-0.5">
                Transaction ID: <span className="font-mono font-semibold">{transactionId || orderId}</span> • Status: Completed
              </p>
            </div>
          </div>
        ) : null}

        {/* Confirmation Header */}
        <div className="text-center mb-6 md:mb-8">
          {isPaymentFailed ? (
            <>
              <div className="inline-flex items-center justify-center w-14 h-14 bg-[#fef2f2] border border-[#dc2626]/20 rounded-[14px] mb-4">
                <XCircle className="w-7 h-7 text-[#dc2626]" strokeWidth={1.75} />
              </div>
              <h1 className="text-[24px] md:text-[30px] font-semibold tracking-[-0.02em] text-[#111827]">
                {failureTitle}
              </h1>
              <p className="text-[#4b5565] text-[14px] max-w-md mx-auto mt-1.5">
                {failureDescription}
              </p>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-14 h-14 bg-[#ecfdf5] border border-[#047857]/20 rounded-[14px] mb-4">
                <CheckCircle className="w-7 h-7 text-[#047857]" strokeWidth={1.75} />
              </div>
              <h1 className="text-[24px] md:text-[30px] font-semibold tracking-[-0.02em] text-[#111827]">
                {isPendingRx ? "Order Received — Pending Verification" : "Order Confirmed"}
              </h1>
              <p className="text-[#4b5565] text-[14px] max-w-md mx-auto mt-1.5">
                {isPendingRx
                  ? "Thank you for shopping with MediSynthia. Your order is awaiting pharmacist prescription verification before payment and dispatch."
                  : "Thank you for shopping with MediSynthia. Your order has been placed and is being processed."}
              </p>
              <div className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#111827]/[0.08] text-[#4b5565] rounded-full text-[12px] font-medium tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.5} />
                Redirecting to order details in {countdown}s
              </div>
            </>
          )}
        </div>

        {/* Main Summary Card */}
        <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] overflow-hidden mb-6">
          <div className="px-5 py-4 sm:px-6 sm:py-5 bg-[#f5f7fa]/70 border-b border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.06em] font-medium text-[#6b7487]">
                Order Number
              </p>
              <h2 className="text-[16px] sm:text-[18px] font-semibold text-[#111827] font-mono mt-0.5 break-all">
                {orderId}
              </h2>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.06em] font-medium text-[#6b7487]">
                Total Amount
              </p>
              <p className="text-[20px] sm:text-[22px] font-semibold font-mono tabular-nums text-[#047857] mt-0.5">
                ৳{Number(totalAmount || 0).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-5 border-b border-[#111827]/[0.08]">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857] shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-[#111827] text-[13.5px] mb-1">
                    Shipping Address
                  </h3>
                  {shippingAddress ? (
                    <p className="text-[#4b5565] text-[13px] leading-relaxed">
                      {shippingAddress.street}<br />
                      {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode || shippingAddress.postalCode}<br />
                      {shippingAddress.country || "Bangladesh"}
                    </p>
                  ) : (
                    <p className="text-[#6b7487] text-[13px]">Address details unavailable</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857] shrink-0">
                  <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-medium text-[#111827] text-[13.5px] mb-1">
                    Payment Method
                  </h3>
                  <p className="text-[#111827] text-[13px] font-medium">
                    {paymentMethod === "sslcommerz" ? "SSLCOMMERZ Online Payment" : "Cash on Delivery"}
                  </p>
                  {isPaymentSuccess ? (
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] text-[11.5px] rounded-[6px] font-medium">
                      Paid via SSLCOMMERZ
                    </span>
                  ) : isPaymentFailed ? (
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-[#fef2f2] border border-[#dc2626]/20 text-[#dc2626] text-[11.5px] rounded-[6px] font-medium">
                      Payment Failed
                    </span>
                  ) : isPendingRx ? (
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-[#fffbeb] border border-[#d97706]/20 text-[#b45309] text-[11.5px] rounded-[6px] font-medium">
                      Awaiting Rx Verification
                    </span>
                  ) : paymentMethod === "sslcommerz" ? (
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-[#eff6ff] border border-[#2563eb]/20 text-[#1d4ed8] text-[11.5px] rounded-[6px] font-medium">
                      Payment Pending
                    </span>
                  ) : (
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-[#fffbeb] border border-[#d97706]/20 text-[#b45309] text-[11.5px] rounded-[6px] font-medium">
                      Pay upon delivery
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-[#111827] text-[14px] mb-3 flex items-center gap-2">
                <Package className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                Order Items ({items?.length || 0})
              </h3>

              <div className="divide-y divide-[#111827]/[0.06] border border-[#111827]/[0.08] rounded-[10px] overflow-hidden">
                {items && items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 sm:px-4 bg-white">
                    <div className="flex items-center gap-3 min-w-0">
                      <Image
                        src={item.image ? (item.image.startsWith('http') ? item.image : `${BACKEND_URL}${item.image}`) : "/assets/products1.png"}
                        alt={item.name || "Item"}
                        width={44}
                        height={44}
                        quality={80}
                        className="w-11 h-11 rounded-[8px] object-cover shrink-0 bg-[#f5f7fa] border border-[#111827]/[0.06]"
                      />
                      <div className="min-w-0">
                        <h4 className="font-medium text-[#111827] text-[13.5px] truncate">{item.name}</h4>
                        <p className="text-[12px] text-[#6b7487] font-mono tabular-nums mt-0.5">
                          Qty: {item.quantity} × ৳{Number(item.price || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold font-mono tabular-nums text-[#111827] text-[13.5px] shrink-0 pl-3">
                      ৳{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => router.push(`/order/${orderId}`)}
            className="w-full sm:w-auto h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] transition-colors duration-150 font-medium text-[13.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            Track Order Status
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
          {hasToken && (
            <button
              onClick={() => router.push("/profile?tab=orders")}
              className="w-full sm:w-auto h-10 px-5 bg-white hover:bg-[#f5f7fa] text-[#111827] border border-[#111827]/[0.14] rounded-[8px] transition-colors duration-150 font-medium text-[13.5px] inline-flex items-center justify-center cursor-pointer"
            >
              View Order History
            </button>
          )}
          <button
            onClick={() => router.push("/")}
            className="w-full sm:w-auto h-10 px-5 bg-white hover:bg-[#f5f7fa] text-[#4b5565] border border-[#111827]/[0.1] rounded-[8px] transition-colors duration-150 font-medium text-[13.5px] inline-flex items-center justify-center cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
