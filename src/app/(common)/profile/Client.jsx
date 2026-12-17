"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { confirmAction } from "@/utils/confirmAlert";
import PrivateRoute from "@/components/PrivateRoute";
import UploadPrescriptionModal from "@/components/UploadPrescriptionModal";
import {
  User,
  Phone,
  Mail,
  Edit2,
  Save,
  X,
  Shield,
  Package,
  Copy,
  Check,
  Home,
  Truck,
  LogOut,
  Camera,
  Award,
  Bell,
  Tag,
  ExternalLink,
  Trash2,
  CheckCheck,
  Store,
  CreditCard,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Upload,
  Eye,
} from "lucide-react";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

function OrdersSection({ navigate, initialView = "orders" }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState(initialView);
  const [retryingId, setRetryingId] = useState(null);
  const [copiedTxn, setCopiedTxn] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    if (initialView) {
      const timer = setTimeout(() => setViewMode(initialView), 0);
      return () => clearTimeout(timer);
    }
  }, [initialView]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/order/orders");
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const totalPages = Math.ceil(orders.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentOrders = orders.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    if (currentPage > totalPages) {
      const timer = setTimeout(() => setCurrentPage(1), 0);
      return () => clearTimeout(timer);
    }
  }, [orders.length, totalPages, currentPage]);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatDateTime = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getOrderDotColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-[#16a34a]";
      case "processing":
      case "confirmed":
        return "bg-[#047857]";
      case "cancelled":
        return "bg-[#dc2626]";
      default:
        return "bg-[#d97706]";
    }
  };

  const getPaymentStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111827]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
            Paid
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#dc2626]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626]" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4b5565]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d97706]" />
            Pending
          </span>
        );
    }
  };

  const handlePayNow = async (e, orderId) => {
    e.stopPropagation();
    try {
      setRetryingId(orderId);
      const res = await axiosClient.post(`/payment/sslcommerz/init/${orderId}`);
      if (res.data?.success && res.data.paymentUrl) {
        toast.success("Redirecting to SSLCOMMERZ gateway...");
        window.location.assign(res.data.paymentUrl);
      } else {
        toast.error(res.data?.message || "Failed to initialize payment");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to initialize payment gateway");
    } finally {
      setRetryingId(null);
    }
  };

  const copyToClipboard = (e, text) => {
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedTxn(text);
    toast.success("Transaction ID copied to clipboard");
    setTimeout(() => setCopiedTxn(null), 2500);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-20 rounded-[10px] bg-[#f5f7fa]" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-10 text-center">
        <div className="w-12 h-12 rounded-[12px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
          <Package className="w-5 h-5" strokeWidth={1.5} />
        </div>
        <h3 className="text-[18px] font-medium text-[#111827] mb-1.5">No orders yet</h3>
        <p className="text-[#4b5565] text-[14px] mb-5">
          You haven&apos;t placed any orders yet.
        </p>
        <Link
          href="/products"
          className="h-10 px-5 inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium transition-colors duration-150"
        >
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] overflow-hidden">
      {/* Header & View Switcher */}
      <div className="p-4 sm:p-6 border-b border-[#111827]/[0.08] bg-[#f5f7fa] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-medium text-[#111827] flex items-center gap-2">
            {viewMode === "payments" ? (
              <>
                <CreditCard className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                Payment history
              </>
            ) : (
              <>
                <Package className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                My orders
              </>
            )}
          </h2>
          <p className="font-mono text-[#6b7487] text-[12px] tabular-nums mt-1">
            {orders.length} order{orders.length !== 1 ? "s" : ""} recorded
          </p>
        </div>

        <div className="inline-flex p-1 bg-[#eceff4] border border-[#111827]/[0.08] rounded-[8px] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("orders")}
            className={`h-8 px-3 text-[12px] font-medium rounded-[6px] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer ${
              viewMode === "orders"
                ? "bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]"
                : "text-[#4b5565] hover:text-[#111827]"
            }`}
          >
            <Package className="w-3.5 h-3.5" strokeWidth={1.5} />
            Order cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode("payments")}
            className={`h-8 px-3 text-[12px] font-medium rounded-[6px] transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer ${
              viewMode === "payments"
                ? "bg-white text-[#047857] shadow-[0_1px_2px_rgba(17,24,39,0.06)]"
                : "text-[#4b5565] hover:text-[#111827]"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" strokeWidth={1.5} />
            Payment table
          </button>
        </div>
      </div>

      {/* Mode 1: Payment History Table */}
      {viewMode === "payments" ? (
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse min-w-[640px]">
            <thead className="bg-[#f5f7fa] border-b border-[#111827]/[0.08] text-[#6b7487] text-[12px] font-medium">
              <tr>
                <th className="py-3 px-4">Order and date</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-4">Payment and transaction</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3 hidden md:table-cell">Order</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111827]/[0.08]">
              {currentOrders.map((order) => {
                const isSSL = order.paymentMethod === "sslcommerz";
                const isPaid = order.paymentStatus === "completed";
                const txnId = order.transactionId || order.bankTranId || null;

                return (
                  <tr key={order._id} className="hover:bg-[#f5f7fa]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/order/${order.orderId}`)}
                        className="font-mono font-medium text-[#047857] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        title={order.orderId}
                      >
                        <span>{order.orderId}</span>
                        <ExternalLink className="w-3 h-3 text-[#6b7487]" strokeWidth={1.5} />
                      </button>
                      <p className="font-mono text-[11px] text-[#6b7487] tabular-nums mt-0.5">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </td>

                    <td className="py-3.5 px-3 font-mono tabular-nums font-medium text-[#111827]">
                      ৳{order.totalAmount?.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[11px] font-medium bg-[#f5f7fa] text-[#111827] border border-[#111827]/[0.08]">
                        {isSSL ? (
                          <>
                            <CreditCard className="w-3 h-3 text-[#4b5565]" strokeWidth={1.5} />
                            SSLCOMMERZ {order.cardType ? `(${order.cardType})` : ""}
                          </>
                        ) : (
                          <>
                            <Truck className="w-3 h-3 text-[#4b5565]" strokeWidth={1.5} />
                            Cash on delivery
                          </>
                        )}
                      </span>

                      {txnId && (
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#6b7487] mt-1">
                          <span className="truncate max-w-[130px]" title={txnId}>
                            {txnId}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => copyToClipboard(e, txnId)}
                            className="text-[#6b7487] hover:text-[#047857] p-0.5 cursor-pointer"
                            title="Copy transaction ID"
                          >
                            {copiedTxn === txnId ? (
                              <Check className="w-3 h-3 text-[#047857]" strokeWidth={1.5} />
                            ) : (
                              <Copy className="w-3 h-3" strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-3">{getPaymentStatusBadge(order.paymentStatus)}</td>

                    <td className="py-3.5 px-3 hidden md:table-cell">
                      <span className="inline-flex items-center gap-1.5 text-[12px] capitalize text-[#4b5565]">
                        <span className={`w-1.5 h-1.5 rounded-full ${getOrderDotColor(order.orderStatus)}`} />
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {isSSL && !isPaid && (
                        <button
                          type="button"
                          onClick={(e) => handlePayNow(e, order.orderId)}
                          disabled={retryingId === order.orderId}
                          className="h-7 px-2.5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[6px] text-[11px] font-medium transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${retryingId === order.orderId ? "animate-spin" : ""}`}
                            strokeWidth={1.5}
                          />
                          {retryingId === order.orderId ? "..." : "Pay now"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/order/${order.orderId}`)}
                        className="h-7 px-2.5 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] rounded-[6px] text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="p-4 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#f5f7fa]">
              <p className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, orders.length)} of{" "}
                {orders.length}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 px-2.5 text-[12px] font-medium rounded-[6px] border border-[#111827]/[0.12] bg-white text-[#111827] hover:bg-[#eceff4] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    type="button"
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 font-mono text-[12px] font-medium tabular-nums rounded-[6px] transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? "bg-[#047857] text-white border border-[#047857]"
                        : "bg-white text-[#4b5565] border border-[#111827]/[0.12] hover:text-[#111827]"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-8 px-2.5 text-[12px] font-medium rounded-[6px] border border-[#111827]/[0.12] bg-white text-[#111827] hover:bg-[#eceff4] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Mode 2: Order Cards View */
        <div className="divide-y divide-[#111827]/[0.08]">
          {currentOrders.map((order) => (
            <div
              key={order._id}
              onClick={() => navigate(`/order/${order.orderId}`)}
              className="p-4 sm:p-6 hover:bg-[#f5f7fa]/60 transition-colors cursor-pointer space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-mono font-medium text-[#111827] text-[14px] sm:text-[15px]">
                      {order.orderId}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[12px] font-medium rounded-[6px] bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827] capitalize">
                      <span className={`w-1.5 h-1.5 rounded-full ${getOrderDotColor(order.orderStatus)}`} />
                      {order.orderStatus}
                    </span>
                    {getPaymentStatusBadge(order.paymentStatus)}
                  </div>
                  <p className="font-mono text-[12px] text-[#6b7487]">
                    Ordered on {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="font-mono text-[16px] sm:text-[18px] font-medium text-[#111827] tabular-nums">
                    ৳{order.totalAmount?.toFixed(2)}
                  </p>
                  <p className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                    {order.items?.length} item{order.items?.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {order.items?.slice(0, 5).map((item, idx) => (
                  <Image
                    key={idx}
                    src={
                      item.image
                        ? item.image.startsWith("http")
                          ? item.image
                          : `${BACKEND_URL}${item.image}`
                        : "/assets/products1.png"
                    }
                    alt={item.name || "Item"}
                    width={56}
                    height={56}
                    quality={80}
                    className="w-14 h-14 object-cover rounded-[8px] border border-[#111827]/[0.08] bg-[#f5f7fa] shrink-0"
                  />
                ))}
                {order.items?.length > 5 && (
                  <div className="w-14 h-14 rounded-[8px] border border-[#111827]/[0.08] bg-[#f5f7fa] flex items-center justify-center shrink-0">
                    <span className="font-mono text-[12px] text-[#6b7487]">
                      +{order.items.length - 5}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#111827]/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                <div>
                  <p className="text-[#6b7487] text-[12px]">Shipping address</p>
                  <p className="text-[#111827] mt-0.5">
                    {order.shippingAddress?.street}, {order.shippingAddress?.city}
                  </p>
                </div>
                <div>
                  <p className="text-[#6b7487] text-[12px]">Payment</p>
                  <p className="text-[#111827] mt-0.5 capitalize flex items-center gap-2 flex-wrap">
                    {order.paymentMethod === "sslcommerz"
                      ? "SSLCOMMERZ"
                      : order.paymentMethod?.replace(/_/g, " ")}
                    {order.transactionId && (
                      <span className="font-mono text-[11px] text-[#6b7487]">
                        ({order.transactionId})
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[12px] font-medium text-[#047857]">
                  View order details →
                </span>
                {order.paymentMethod === "sslcommerz" && order.paymentStatus !== "completed" && (
                  <button
                    type="button"
                    onClick={(e) => handlePayNow(e, order.orderId)}
                    disabled={retryingId === order.orderId}
                    className="h-8 px-3 bg-[#047857] hover:bg-[#065f46] text-white rounded-[6px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${retryingId === order.orderId ? "animate-spin" : ""}`}
                      strokeWidth={1.5}
                    />
                    {retryingId === order.orderId ? "Connecting..." : "Pay now"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LoyaltySection() {
  const [loyalty, setLoyalty] = useState(null);
  const [savedDiscounts, setSavedDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [loyaltyRes, discountsRes] = await Promise.allSettled([
          axiosClient.get("/user-loyalty/my-status"),
          axiosClient.get("/user/saved-discounts"),
        ]);

        if (loyaltyRes.status === "fulfilled" && loyaltyRes.value.data?.success) {
          setLoyalty(loyaltyRes.value.data.loyalty);
        }
        if (discountsRes.status === "fulfilled" && discountsRes.value.data?.success) {
          setSavedDiscounts(discountsRes.value.data.savedDiscounts || []);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 space-y-4">
        <div className="h-32 rounded-[12px] bg-[#eceff4]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 rounded-[12px] bg-[#f5f7fa]" />
          <div className="h-24 rounded-[12px] bg-[#f5f7fa]" />
          <div className="h-24 rounded-[12px] bg-[#f5f7fa]" />
        </div>
      </div>
    );
  }

  const currentTier = loyalty?.currentTier || "Regular";
  const discountPct = loyalty?.discountPercentage || 0;
  const totalSpent = loyalty?.totalSpent || 0;
  const completedOrders = loyalty?.completedOrdersCount || 0;
  const nextTier = loyalty?.nextTier;

  return (
    <div className="space-y-6">
      {/* Tier Card */}
      <div className="rounded-[16px] p-6 sm:p-8 bg-[#065f46] text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white/15 text-[12px] font-medium">
              <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
              {currentTier} member
            </span>
            <h2 className="text-[22px] sm:text-[28px] leading-8 font-medium">
              {discountPct > 0
                ? `${discountPct}% lifetime discount active`
                : "MediSynthia rewards"}
            </h2>
            <p className="text-white/80 text-[13px] sm:text-[14px] max-w-xl leading-5">
              {discountPct > 0
                ? `You automatically save ${discountPct}% on eligible medicine purchases based on your loyalty tier.`
                : "Complete orders to unlock Bronze, Silver, and Gold automatic discounts."}
            </p>
          </div>

          <div className="bg-white/10 rounded-[12px] p-4 sm:p-5 border border-white/15 text-center min-w-[160px]">
            <p className="text-[12px] text-white/75">Current tier</p>
            <p className="text-[24px] font-medium mt-0.5">{currentTier}</p>
            <p className="font-mono text-[12px] text-white/85 tabular-nums mt-1">
              {discountPct}% off orders
            </p>
          </div>
        </div>

        {nextTier && (
          <div className="mt-6 pt-5 border-t border-white/15">
            <div className="flex flex-wrap justify-between items-center gap-2 text-[12px] mb-2">
              <span>Next tier: {nextTier.tier}</span>
              <span className="font-mono tabular-nums">
                Spend ৳{nextTier.spentRequired.toFixed(2)} more and {nextTier.ordersRequired} more orders
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-[width] duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(10, (totalSpent / (totalSpent + nextTier.spentRequired)) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-[14px] border border-[#111827]/[0.08]">
          <p className="text-[12px] text-[#6b7487]">Total spent</p>
          <p className="font-mono text-[24px] font-medium text-[#111827] tabular-nums mt-1">
            ৳{totalSpent.toFixed(2)}
          </p>
          <p className="text-[12px] text-[#6b7487] mt-1">Across completed orders</p>
        </div>
        <div className="bg-white p-5 rounded-[14px] border border-[#111827]/[0.08]">
          <p className="text-[12px] text-[#6b7487]">Completed orders</p>
          <p className="font-mono text-[24px] font-medium text-[#111827] tabular-nums mt-1">
            {completedOrders}
          </p>
          <p className="text-[12px] text-[#6b7487] mt-1">Delivered purchases</p>
        </div>
        <div className="bg-white p-5 rounded-[14px] border border-[#111827]/[0.08]">
          <p className="text-[12px] text-[#6b7487]">Buying discount</p>
          <p className="font-mono text-[24px] font-medium text-[#047857] tabular-nums mt-1">
            {discountPct}%
          </p>
          <p className="text-[12px] text-[#6b7487] mt-1">Applied at checkout</p>
        </div>
      </div>

      {/* Saved Coupons */}
      <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-6">
        <h3 className="text-[16px] font-medium text-[#111827] mb-4 flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
          Saved coupons and promos{" "}
          <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
            ({savedDiscounts.length})
          </span>
        </h3>

        {savedDiscounts.length === 0 ? (
          <div className="text-center py-8 text-[#6b7487] text-[13px] bg-[#f5f7fa] rounded-[12px] border border-[#111827]/[0.06]">
            No saved coupon codes yet. Coupons saved from notifications appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedDiscounts.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-[12px] border border-dashed border-[#047857]/40 bg-[#f5f7fa] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-medium text-[14px] text-[#047857]">
                      {item.couponCode}
                    </span>
                    {item.discountAmount && (
                      <span className="font-mono text-[11px] font-medium text-[#111827] bg-white border border-[#111827]/[0.08] px-2 py-0.5 rounded-[4px] tabular-nums">
                        ৳{item.discountAmount} off
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[#4b5565] mt-1 truncate">
                    {item.title || "Special discount coupon"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(item.couponCode);
                    toast.success(`Copied code ${item.couponCode}`);
                  }}
                  className="h-8 px-3 text-[12px] font-medium rounded-[6px] bg-[#047857] hover:bg-[#065f46] text-white transition-colors shrink-0 cursor-pointer"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationsSection() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/notification?page=1&limit=50");
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotifs();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const markAllRead = async () => {
    try {
      await axiosClient.patch("/notification/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch {}
  };

  const markSingleRead = async (id) => {
    try {
      await axiosClient.patch(`/notification/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch {}
  };

  const deleteSingle = async (id) => {
    try {
      await axiosClient.delete(`/notification/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success("Notification deleted");
    } catch {}
  };

  if (loading) {
    return (
      <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-16 rounded-[10px] bg-[#f5f7fa]" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-[#111827]/[0.08] bg-[#f5f7fa] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-medium text-[#111827] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
            All notifications{" "}
            <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
              ({notifications.length})
            </span>
          </h2>
          <p className="text-[13px] text-[#4b5565] mt-0.5">
            Order updates, discounts, and system alerts
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium rounded-[6px] text-[#047857] bg-white border border-[#111827]/[0.08] hover:bg-[#eceff4] transition-colors cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            Mark all read
          </button>
        )}
      </div>

      <div className="divide-y divide-[#111827]/[0.08]">
        {notifications.length === 0 ? (
          <div className="p-10 text-center text-[#6b7487]">
            <Bell className="w-8 h-8 text-[#6b7487] mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-[14px] font-medium text-[#111827]">No notifications yet</p>
            <p className="text-[13px] text-[#6b7487] mt-1">
              Order and promo notifications will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                notif.isRead ? "bg-white" : "bg-[#f5f7fa]/70"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {!notif.isRead && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                  )}
                  <h4 className="font-medium text-[14px] text-[#111827]">
                    {notif.title || "Notification"}
                  </h4>
                  <span className="font-mono text-[11px] text-[#6b7487] tabular-nums">
                    {new Date(notif.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-[13px] text-[#4b5565] leading-5">
                  {notif.message}
                </p>
                {notif.link && (
                  <Link
                    href={notif.link}
                    className="inline-flex items-center gap-1 text-[12px] text-[#047857] hover:underline font-medium mt-2"
                  >
                    View details
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markSingleRead(notif._id)}
                    className="w-8 h-8 inline-flex items-center justify-center text-[#6b7487] hover:text-[#047857] rounded-[6px] hover:bg-[#eceff4] transition-colors cursor-pointer"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteSingle(notif._id)}
                  className="w-8 h-8 inline-flex items-center justify-center text-[#6b7487] hover:text-[#dc2626] rounded-[6px] hover:bg-[#fef2f2] transition-colors cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function ProfileClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { logout, isRetailer } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams?.get("tab") || "profile");

  useEffect(() => {
    const tabParam = searchParams?.get("tab");
    if (tabParam) {
      const timer = setTimeout(() => setActiveTab(tabParam), 0);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const [copiedToDelivery, setCopiedToDelivery] = useState(false);
  const [useHomeAsDelivery, setUseHomeAsDelivery] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      router.push("/login");
    } catch {
      router.push("/login");
      toast.error("Logged out");
    }
  };

  const [user, setUser] = useState({
    username: "",
    email: "",
    phone: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Bangladesh",
    },
    deliveryAddress: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Bangladesh",
    },
  });

  const [editData, setEditData] = useState({
    username: "",
    phone: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Bangladesh",
    },
    deliveryAddress: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Bangladesh",
    },
  });

  const [errors, setErrors] = useState({});

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/user/profile");
      if (res.data.success) {
        const userData = res.data.data;
        setUser(userData);
        setEditData({
          username: userData.username || "",
          phone: userData.phone || "",
          address: userData.address || {
            street: "",
            city: "",
            state: "",
            postalCode: "",
            country: "Bangladesh",
          },
          deliveryAddress: userData.deliveryAddress || {
            street: "",
            city: "",
            state: "",
            postalCode: "",
            country: "Bangladesh",
          },
        });
        if (
          userData.deliveryAddress &&
          userData.address &&
          JSON.stringify(userData.deliveryAddress) ===
            JSON.stringify(userData.address)
        ) {
          setUseHomeAsDelivery(true);
        }
      } else {
        toast.error(res.data.message || "Failed to fetch profile");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Please login to view profile");
        router.push("/login");
      } else {
        toast.error("Failed to load profile");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size should be less than 5MB");
      return;
    }

    try {
      setUploadingPhoto(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await axiosClient.put("/user/profile", formData);

      if (res.data?.success) {
        toast.success("Profile photo updated successfully");
        const updatedPhotoURL = res.data.data?.photoURL;
        setUser((prev) => ({ ...prev, photoURL: updatedPhotoURL }));

        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            parsed.photoURL = updatedPhotoURL;
            localStorage.setItem("user", JSON.stringify(parsed));
          } catch {}
        }
      } else {
        toast.error(res.data?.message || "Failed to update profile photo");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const field = name.split(".")[1];
      setEditData((prev) => ({
        ...prev,
        address: { ...prev.address, [field]: value },
      }));
    } else {
      setEditData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleDeliveryChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      deliveryAddress: { ...prev.deliveryAddress, [name]: value },
    }));
    if (errors[`delivery.${name}`]) {
      setErrors((prev) => ({ ...prev, [`delivery.${name}`]: "" }));
    }
  };

  const toggleUseHomeAsDelivery = (e) => {
    const checked = e.target.checked;
    setUseHomeAsDelivery(checked);
    if (checked) {
      setEditData((prev) => ({
        ...prev,
        deliveryAddress: { ...prev.address },
      }));
    }
  };

  const copyAddressToDelivery = () => {
    setEditData((prev) => ({
      ...prev,
      deliveryAddress: { ...prev.address },
    }));
    setCopiedToDelivery(true);
    setTimeout(() => setCopiedToDelivery(false), 2000);
    toast.success("Home address copied to delivery address");
  };

  const formatAddress = (addr) => {
    if (!addr) return "No address";
    const formatted = [addr.street, addr.city, addr.state, addr.postalCode, addr.country]
      .filter(Boolean)
      .join(", ");
    return formatted || "No address";
  };

  const validateForm = () => {
    const newErrors = {};

    if (!editData.username.trim()) {
      newErrors.username = "Username is required";
    }
    if (!editData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }
    if (
      editData.phone &&
      !/^\d{10,15}$/.test(editData.phone.replace(/\D/g, ""))
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateDeliveryForm = () => {
    const newErrors = {};

    if (!editData.deliveryAddress.street.trim()) {
      newErrors["delivery.street"] = "Street address is required";
    }
    if (!editData.deliveryAddress.city.trim()) {
      newErrors["delivery.city"] = "City is required";
    }
    if (!editData.deliveryAddress.state.trim()) {
      newErrors["delivery.state"] = "State/District is required";
    }
    if (!editData.deliveryAddress.postalCode.trim()) {
      newErrors["delivery.postalCode"] = "Postal code is required";
    }
    if (!editData.deliveryAddress.country.trim()) {
      newErrors["delivery.country"] = "Country is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveAll = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required profile fields");
      return;
    }

    if (!useHomeAsDelivery && !validateDeliveryForm()) {
      toast.error("Please fill in all required delivery address fields");
      return;
    }

    try {
      setSaving(true);

      const basicRes = await axiosClient.put("/user/updatebasicaddress", {
        username: editData.username,
        phone: editData.phone,
        address: editData.address,
      });

      if (!basicRes.data.success) {
        toast.error(basicRes.data.message || "Failed to update profile");
        return;
      }

      const deliveryToSave = useHomeAsDelivery ? editData.address : editData.deliveryAddress;
      const deliveryRes = await axiosClient.put(
        "/user/deliveryaddress",
        deliveryToSave
      );
      if (!deliveryRes.data.success) {
        toast.error(
          deliveryRes.data.message || "Failed to update delivery address"
        );
        return;
      }

      toast.success("All changes saved successfully");
      setUser((prev) => ({
        ...prev,
        username: editData.username,
        phone: editData.phone,
        address: editData.address,
        deliveryAddress: useHomeAsDelivery
          ? editData.address
          : editData.deliveryAddress,
      }));
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditData({
      username: user.username || "",
      phone: user.phone || "",
      address: user.address || {
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "Bangladesh",
      },
      deliveryAddress: user.deliveryAddress || {
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "Bangladesh",
      },
    });
    setErrors({});
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fa] pt-6 px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20">
        <div className="w-full max-w-[2400px] mx-auto space-y-6">
          <div className="h-28 rounded-[16px] bg-white border border-[#111827]/[0.08]" />
          <div className="h-64 rounded-[16px] bg-white border border-[#111827]/[0.08]" />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "profile", label: "Profile details", icon: User },
    { id: "orders", label: "Order history", icon: Package },
    { id: "payment_history", label: "Payment history", icon: CreditCard },
    { id: "loyalty", label: "Rewards and discounts", icon: Award },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
  ];

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
        <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
          {/* Profile Header Card */}
          <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-4 sm:p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="relative group cursor-pointer shrink-0"
                onClick={() => fileInputRef.current?.click()}
                title="Click to change profile picture"
              >
                {(user.photoURL || user.avatar || user.picture) && !photoError ? (
                  <Image
                    src={
                      (user.photoURL || user.avatar || user.picture).startsWith("http")
                        ? user.photoURL || user.avatar || user.picture
                        : `${BACKEND_URL}${user.photoURL || user.avatar || user.picture}`
                    }
                    alt={user.username || "Profile"}
                    width={80}
                    height={80}
                    quality={85}
                    onError={() => setPhotoError(true)}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#111827]/[0.12]"
                  />
                ) : (
                  <Image
                    src="/user.svg"
                    alt={user.username || "Profile"}
                    width={80}
                    height={80}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#111827]/[0.12] bg-[#f5f7fa]"
                  />
                )}

                <div className="absolute inset-0 bg-[#111827]/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-white">
                  <Camera className="w-5 h-5" strokeWidth={1.5} />
                </div>

                {uploadingPhoto && (
                  <div className="absolute inset-0 bg-[#111827]/60 rounded-full flex items-center justify-center text-white text-[11px] font-mono">
                    ...
                  </div>
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="min-w-0">
                <h1 className="text-[20px] sm:text-[24px] font-medium text-[#111827] truncate">
                  {user.username}
                </h1>
                <p className="text-[#4b5565] text-[13px] sm:text-[14px] truncate">
                  {user.email}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[12px] text-[#047857] hover:underline mt-0.5 cursor-pointer"
                >
                  Change photo
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {activeTab === "profile" &&
                (!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Edit profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveAll}
                      disabled={saving}
                      className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {saving ? "Saving..." : "Save all"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className="h-9 px-3 inline-flex items-center gap-1 bg-white hover:bg-[#eceff4] border border-[#111827]/[0.14] text-[#111827] text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Cancel
                    </button>
                  </div>
                ))}

              {user?.role !== "user" && (isRetailer || user?.role === "retailer") && (
                <Link
                  href="/dashboard"
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#eceff4] hover:bg-[#e2e7ef] border border-[#111827]/[0.12] text-[#111827] text-[13px] font-medium rounded-[8px] transition-colors"
                  title="Pharmacy Retailer Portal"
                >
                  <Store className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                  <span>Pharmacy portal</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="h-9 px-3 inline-flex items-center gap-1.5 border border-[#111827]/[0.14] hover:border-[#dc2626]/40 text-[#4b5565] hover:text-[#dc2626] hover:bg-[#fef2f2] text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer ml-auto sm:ml-0"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-[#111827]/[0.08] mb-6 overflow-x-auto scrollbar-hide gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive =
                activeTab === tab.id ||
                (tab.id === "payment_history" && activeTab === "payments");
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-4 font-medium text-[13px] sm:text-[14px] whitespace-nowrap border-b-2 transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? "border-[#047857] text-[#111827]"
                      : "border-transparent text-[#6b7487] hover:text-[#111827]"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? "text-[#047857]" : "text-[#6b7487]"}`}
                    strokeWidth={1.5}
                  />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              {/* Personal Info */}
              <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-6">
                <h2 className="text-[16px] font-medium text-[#111827] mb-5 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                  Personal information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                      Full name
                    </label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="username"
                          value={editData.username}
                          onChange={handleEditChange}
                          className={`w-full h-10 px-3.5 border text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                            errors.username
                              ? "border-[#dc2626]"
                              : "border-[#111827]/[0.14] focus:border-[#047857]"
                          }`}
                        />
                        {errors.username && (
                          <p className="text-[#dc2626] text-[12px] mt-1">{errors.username}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[#111827] text-[14px] font-medium py-1.5">
                        {user.username || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                      Email address (cannot be changed)
                    </label>
                    <div className="flex items-center gap-2 py-1.5 text-[#4b5565] text-[14px]">
                      <Mail className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                      <span>{user.email}</span>
                      <Shield className="w-4 h-4 text-[#047857] ml-auto" strokeWidth={1.5} title="Verified email" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                      Phone number
                    </label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="phone"
                          value={editData.phone}
                          onChange={handleEditChange}
                          placeholder="01700000000"
                          className={`w-full h-10 px-3.5 border font-mono text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                            errors.phone
                              ? "border-[#dc2626]"
                              : "border-[#111827]/[0.14] focus:border-[#047857]"
                          }`}
                        />
                        {errors.phone && (
                          <p className="text-[#dc2626] text-[12px] mt-1">{errors.phone}</p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 py-1.5 text-[#111827] font-mono text-[14px] font-medium">
                        <Phone className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                        <span>{user.phone || "Not specified"}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Home Address */}
              <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-6">
                <h2 className="text-[16px] font-medium text-[#111827] mb-5 flex items-center gap-2">
                  <Home className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                  Home / primary address
                </h2>

                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                        Street address
                      </label>
                      <input
                        type="text"
                        name="address.street"
                        value={editData.address.street}
                        onChange={handleEditChange}
                        placeholder="House/holding no, road no, area"
                        className="w-full h-10 px-3.5 border border-[#111827]/[0.14] text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                        City / Upazila
                      </label>
                      <input
                        type="text"
                        name="address.city"
                        value={editData.address.city}
                        onChange={handleEditChange}
                        placeholder="City"
                        className="w-full h-10 px-3.5 border border-[#111827]/[0.14] text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                        State / District
                      </label>
                      <input
                        type="text"
                        name="address.state"
                        value={editData.address.state}
                        onChange={handleEditChange}
                        placeholder="District"
                        className="w-full h-10 px-3.5 border border-[#111827]/[0.14] text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                        Postal code
                      </label>
                      <input
                        type="text"
                        name="address.postalCode"
                        value={editData.address.postalCode}
                        onChange={handleEditChange}
                        placeholder="Postal code"
                        className="w-full h-10 px-3.5 border border-[#111827]/[0.14] font-mono text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        name="address.country"
                        value={editData.address.country}
                        onChange={handleEditChange}
                        className="w-full h-10 px-3.5 border border-[#111827]/[0.14] text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-[#4b5565] text-[14px] py-1">
                    {formatAddress(user.address)}
                  </p>
                )}
              </div>

              {/* Delivery Address */}
              <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
                  <h2 className="text-[16px] font-medium text-[#111827] flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                    Delivery address
                  </h2>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={copyAddressToDelivery}
                      className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#047857] bg-[#f5f7fa] hover:bg-[#eceff4] border border-[#111827]/[0.08] rounded-[6px] transition-colors cursor-pointer"
                    >
                      {copiedToDelivery ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Copy home address
                        </>
                      )}
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <label className="flex items-center gap-2.5 p-3 bg-[#f5f7fa] rounded-[8px] border border-[#111827]/[0.08] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useHomeAsDelivery}
                        onChange={toggleUseHomeAsDelivery}
                        className="w-4 h-4 accent-[#047857] rounded-[4px]"
                      />
                      <span className="text-[13px] text-[#111827] font-medium">
                        Use home address as delivery address
                      </span>
                    </label>

                    {!useHomeAsDelivery && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="sm:col-span-2">
                          <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                            Street address <span className="text-[#dc2626]">*</span>
                          </label>
                          <input
                            type="text"
                            name="street"
                            value={editData.deliveryAddress.street}
                            onChange={handleDeliveryChange}
                            placeholder="House/holding no, road no, area"
                            className={`w-full h-10 px-3.5 border text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                              errors["delivery.street"]
                                ? "border-[#dc2626]"
                                : "border-[#111827]/[0.14] focus:border-[#047857]"
                            }`}
                          />
                          {errors["delivery.street"] && (
                            <p className="text-[#dc2626] text-[12px] mt-1">
                              {errors["delivery.street"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                            City / Upazila <span className="text-[#dc2626]">*</span>
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={editData.deliveryAddress.city}
                            onChange={handleDeliveryChange}
                            placeholder="City"
                            className={`w-full h-10 px-3.5 border text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                              errors["delivery.city"]
                                ? "border-[#dc2626]"
                                : "border-[#111827]/[0.14] focus:border-[#047857]"
                            }`}
                          />
                          {errors["delivery.city"] && (
                            <p className="text-[#dc2626] text-[12px] mt-1">
                              {errors["delivery.city"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                            State / District <span className="text-[#dc2626]">*</span>
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={editData.deliveryAddress.state}
                            onChange={handleDeliveryChange}
                            placeholder="District"
                            className={`w-full h-10 px-3.5 border text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                              errors["delivery.state"]
                                ? "border-[#dc2626]"
                                : "border-[#111827]/[0.14] focus:border-[#047857]"
                            }`}
                          />
                          {errors["delivery.state"] && (
                            <p className="text-[#dc2626] text-[12px] mt-1">
                              {errors["delivery.state"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                            Postal code <span className="text-[#dc2626]">*</span>
                          </label>
                          <input
                            type="text"
                            name="postalCode"
                            value={editData.deliveryAddress.postalCode}
                            onChange={handleDeliveryChange}
                            placeholder="Postal code"
                            className={`w-full h-10 px-3.5 border font-mono text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                              errors["delivery.postalCode"]
                                ? "border-[#dc2626]"
                                : "border-[#111827]/[0.14] focus:border-[#047857]"
                            }`}
                          />
                          {errors["delivery.postalCode"] && (
                            <p className="text-[#dc2626] text-[12px] mt-1">
                              {errors["delivery.postalCode"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                            Country <span className="text-[#dc2626]">*</span>
                          </label>
                          <input
                            type="text"
                            name="country"
                            value={editData.deliveryAddress.country}
                            onChange={handleDeliveryChange}
                            className={`w-full h-10 px-3.5 border text-[14px] rounded-[8px] bg-[#f5f7fa] focus:bg-white outline-none focus:ring-2 focus:ring-[#047857]/20 ${
                              errors["delivery.country"]
                                ? "border-[#dc2626]"
                                : "border-[#111827]/[0.14] focus:border-[#047857]"
                            }`}
                          />
                          {errors["delivery.country"] && (
                            <p className="text-[#dc2626] text-[12px] mt-1">
                              {errors["delivery.country"]}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[#4b5565] text-[14px] py-1">
                    {formatAddress(user.deliveryAddress)}
                  </p>
                )}

                {isEditing && (
                  <div className="flex items-center justify-end gap-3 pt-5 border-t border-[#111827]/[0.08] mt-5">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className="h-10 px-4 border border-[#111827]/[0.14] text-[#111827] text-[14px] font-medium rounded-[8px] hover:bg-[#f5f7fa] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveAll}
                      disabled={saving}
                      className="h-10 inline-flex items-center gap-2 px-5 bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium rounded-[8px] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-4 h-4" strokeWidth={1.5} />
                      {saving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {(activeTab === "orders" ||
            activeTab === "payment_history" ||
            activeTab === "payments") && (
            <OrdersSection
              navigate={(url) => router.push(url)}
              initialView={
                activeTab === "payment_history" || activeTab === "payments"
                  ? "payments"
                  : "orders"
              }
            />
          )}

          {activeTab === "loyalty" && <LoyaltySection />}

          {activeTab === "notifications" && <NotificationsSection />}

          {activeTab === "prescriptions" && (
            <PrescriptionsSection userId={user?._id || user?.id} />
          )}
        </div>
      </div>
    </PrivateRoute>
  );
}

function PrescriptionsSection({ userId }) {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/prescription/get-prescription?page=1&limit=50");
      if (res.data.success) {
        const list = res.data.prescriptions || [];
        const own = userId
          ? list.filter((p) => {
              const pUserId = typeof p.userId === "object" ? p.userId?._id : p.userId;
              return !pUserId || String(pUserId) === String(userId);
            })
          : list;
        setPrescriptions(own);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load prescriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPrescriptions();
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const handleDelete = async (id) => {
    const confirmed = await confirmAction({
      title: "Delete prescription?",
      text: "Are you sure you want to delete this prescription?",
      confirmButtonText: "Yes, delete",
    });
    if (!confirmed) return;
    setDeletingId(id);
    try {
      const res = await axiosClient.delete(`/prescription/delete/${id}`);
      if (res.data.success) {
        toast.success("Prescription deleted");
        setPrescriptions((prev) => prev.filter((p) => p._id !== id));
      } else {
        toast.error(res.data.message || "Failed to delete prescription");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete prescription");
    } finally {
      setDeletingId(null);
    }
  };

  const getFileUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${BACKEND_URL}${url}`;
  };

  return (
    <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-[18px] font-medium text-[#111827] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
            My uploaded prescriptions
          </h2>
          <p className="text-[13px] text-[#4b5565] mt-0.5">
            View or manage prescriptions uploaded for pharmacist review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="h-9 px-4 inline-flex items-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13px] font-medium transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Upload className="w-4 h-4" strokeWidth={1.5} />
          Upload prescription
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 rounded-[12px] bg-[#f5f7fa]" />
          <div className="h-28 rounded-[12px] bg-[#f5f7fa]" />
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-[#111827]/[0.14] rounded-[12px] bg-[#f5f7fa]">
          <FileText className="w-8 h-8 text-[#6b7487] mx-auto mb-2" strokeWidth={1.5} />
          <p className="text-[#111827] text-[14px] font-medium">
            No prescriptions uploaded yet
          </p>
          <p className="text-[12px] text-[#6b7487] mt-1">
            Upload a prescription to order prescription-only medicines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.map((p) => {
            const fileUrl = getFileUrl(p.prescriptionUrl);
            const isPdf = fileUrl.toLowerCase().endsWith(".pdf");
            const dotColor =
              p.status === "approved" || p.status === "verified"
                ? "bg-[#16a34a]"
                : p.status === "rejected"
                ? "bg-[#dc2626]"
                : "bg-[#d97706]";

            return (
              <div
                key={p._id}
                className="border border-[#111827]/[0.08] rounded-[12px] p-4 flex flex-col justify-between gap-3 bg-white"
              >
                <div className="flex gap-3">
                  <div className="w-16 h-16 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] overflow-hidden flex items-center justify-center shrink-0">
                    {isPdf ? (
                      <FileText className="w-6 h-6 text-[#dc2626]" strokeWidth={1.5} />
                    ) : fileUrl ? (
                      <Image
                        src={fileUrl}
                        alt="Prescription"
                        width={64}
                        height={64}
                        quality={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileText className="w-6 h-6 text-[#6b7487]" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium capitalize text-[#111827]">
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                        {p.status || "pending"}
                      </span>
                      <span className="font-mono text-[11px] text-[#6b7487] tabular-nums">
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#4b5565] mt-1.5 line-clamp-2">
                      {p.notes || "No notes provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[#111827]/[0.08]">
                  {fileUrl && (
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111827] bg-[#f5f7fa] hover:bg-[#eceff4] border border-[#111827]/[0.08] rounded-[6px] transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.5} />
                      View file
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    disabled={deletingId === p._id}
                    className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#dc2626] bg-[#fef2f2] hover:bg-[#fee2e2] rounded-[6px] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {deletingId === p._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <UploadPrescriptionModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={() => {
          setShowUploadModal(false);
          fetchPrescriptions();
        }}
      />
    </div>
  );
}
