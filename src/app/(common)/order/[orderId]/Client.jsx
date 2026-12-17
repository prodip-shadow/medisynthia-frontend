"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  Package,
  Truck,
  CreditCard,
  Calendar,
  AlertCircle,
  Check,
  XCircle,
  Edit2,
  Save,
  X,
  Download,
  Key,
  Copy,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
  Eye,
  Printer,
} from "lucide-react";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function OrderDetailsClient({ orderId }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceHtml, setInvoiceHtml] = useState("");
  const { isAuthenticated: hasToken, isInitialized } = useAuth();
  const [loadingInvoice, setLoadingInvoice] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [retryingPayment, setRetryingPayment] = useState(false);
  const [guestPhone, setGuestPhone] = useState("");
  const [invoicePhone, setInvoicePhone] = useState("");

  const [isAddressEditing, setIsAddressEditing] = useState(false);
  const [isItemsEditing, setIsItemsEditing] = useState(false);
  const [editData, setEditData] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });
  const [editItems, setEditItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [refreshingTracking, setRefreshingTracking] = useState(false);

  const handleRefreshParcelTracking = async () => {
    const code = order?.deliveryPartner?.trackingCode || order?.trackingNumber || order?.orderId;
    if (!code) return;
    setRefreshingTracking(true);
    try {
      const res = await axiosClient.get(`/order/delivery/track/${encodeURIComponent(code)}`);
      if (res.data?.success && res.data.consignment) {
        const c = res.data.consignment;
        setOrder((prev) => ({
          ...prev,
          orderStatus: c.orderStatus || prev.orderStatus,
          carrier: c.carrier || prev.carrier,
          trackingNumber: c.trackingCode || prev.trackingNumber,
          deliveryDate: c.estimatedDeliveryDate || prev.deliveryDate,
          deliveryPartner: {
            ...(prev.deliveryPartner || {}),
            partnerName: c.carrier || prev.deliveryPartner?.partnerName,
            trackingCode: c.trackingCode || prev.deliveryPartner?.trackingCode,
            consignmentId: c.consignmentId || prev.deliveryPartner?.consignmentId,
            trackingUrl: c.trackingUrl || prev.deliveryPartner?.trackingUrl,
            deliveryStatus: c.deliveryStatus || prev.deliveryPartner?.deliveryStatus,
            estimatedDeliveryDate: c.estimatedDeliveryDate || prev.deliveryPartner?.estimatedDeliveryDate,
          },
        }));
        toast.success("Courier tracking status refreshed!");
      } else {
        toast.error(res.data?.message || "Could not refresh tracking status");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "No live courier consignment found yet");
    } finally {
      setRefreshingTracking(false);
    }
  };

  useEffect(() => {
    if (!isInitialized) return;
    let cancelled = false;

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        let res;
        try {
          if (hasToken) {
            res = await axiosClient.get(`/order/orders/${orderId}`);
          } else {
            res = await axiosClient.get(`/order/track/${orderId}`);
          }
        } catch (firstErr) {
          const status = firstErr?.response?.status;
          if (!hasToken || status === 401 || status === 403) {
            res = await axiosClient.get(`/order/track/${orderId}`);
          } else {
            throw firstErr;
          }
        }

        if (cancelled) return;

        if (res?.data?.success) {
          const ord = res.data.order;
          setOrder(ord);
          const storedGuestPhone = (() => {
            if (typeof window === "undefined") return "";
            try {
              const raw = sessionStorage.getItem("confirmation_order_details");
              const parsed = raw ? JSON.parse(raw) : null;
              return parsed?.orderId === ord.orderId ? parsed?.guestPhone || "" : "";
            } catch {
              return "";
            }
          })();
          const resolvedPhone = ord.guestInfo?.phone || ord.guestPhone || storedGuestPhone || "";
          if (resolvedPhone) {
            setGuestPhone((prev) => prev || resolvedPhone);
          }

          setEditData({
            street: ord.shippingAddress?.street || "",
            city: ord.shippingAddress?.city || "",
            state: ord.shippingAddress?.state || "",
            zipCode: ord.shippingAddress?.zipCode || "",
            country: ord.shippingAddress?.country || "",
          });
          setEditItems(
            ord.items?.map((item) => ({
              _id: item._id,
              productId: item.productId,
              name: item.name,
              quantity: item.quantity,
              price: item.price,
              image: item.image,
            })) || [],
          );
        } else {
          toast.error(res?.data?.message || "Failed to fetch order details");
        }
      } catch (err) {
        if (cancelled) return;
        if (err.response?.status === 404) {
          toast.error("Order not found");
        } else {
          toast.error(err.response?.data?.message || "Failed to load order details");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrderDetails();
    return () => {
      cancelled = true;
    };
  }, [orderId, isInitialized, hasToken]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      const res = await axiosClient.put(`/order/orders/${orderId}`, {
        orderStatus: "Cancelled",
      });
      if (res.data.success) {
        toast.success("Order cancelled successfully");
        setOrder(res.data.order);
        setShowCancelModal(false);
      } else {
        toast.error(res.data.message || "Failed to cancel order");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveAddress = async () => {
    if (
      !editData.street ||
      !editData.city ||
      !editData.state ||
      !editData.country
    ) {
      toast.error("Please fill in all required address fields");
      return;
    }

    try {
      setSaving(true);
      const res = await axiosClient.put(`/order/orders/${orderId}/address`, {
        shippingAddress: {
          street: editData.street,
          city: editData.city,
          state: editData.state,
          zipCode: editData.zipCode,
          country: editData.country,
        },
      });

      if (res.data.success) {
        setOrder(res.data.order);
        toast.success("Shipping address updated successfully");
        setIsAddressEditing(false);
      } else {
        toast.error(res.data.message || "Failed to update address");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update address");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData({
      street: order.shippingAddress?.street || "",
      city: order.shippingAddress?.city || "",
      state: order.shippingAddress?.state || "",
      zipCode: order.shippingAddress?.zipCode || "",
      country: order.shippingAddress?.country || "",
    });
    setIsAddressEditing(false);
  };

  const handleItemQuantityChange = (index, newQuantity) => {
    const qty = Math.max(1, parseInt(newQuantity) || 1);
    setEditItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: qty };
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setEditItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveItems = async () => {
    if (editItems.length === 0) {
      toast.error("Order must have at least one item");
      return;
    }

    try {
      setSaving(true);
      const res = await axiosClient.put(`/order/orders/${orderId}/items`, {
        items: editItems,
      });

      if (res.data.success) {
        setOrder(res.data.order);
        toast.success("Order items updated successfully");
        setIsItemsEditing(false);
      } else {
        toast.error(res.data.message || "Failed to update items");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update items");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelItemsEdit = () => {
    setEditItems(
      order.items?.map((item) => ({
        _id: item._id,
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      })) || [],
    );
    setIsItemsEditing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-[#ecfdf5] text-[#047857] border-[#047857]/20";
      case "processing":
      case "confirmed":
      case "shipped":
        return "bg-[#eff6ff] text-[#1d4ed8] border-[#2563eb]/20";
      case "cancelled":
        return "bg-[#fef2f2] text-[#dc2626] border-[#dc2626]/20";
      case "pending":
      default:
        return "bg-[#fffbeb] text-[#b45309] border-[#d97706]/20";
    }
  };

  const canEdit = Boolean(
    hasToken && !order?.isGuestOrder && order?.orderStatus?.toLowerCase() === "pending"
  );

  const isGuestOrder = Boolean(order?.isGuestOrder || !hasToken);
  const effectiveGuestPhone = (
    guestPhone ||
    order?.guestInfo?.phone ||
    order?.guestPhone ||
    ""
  ).trim();

  const canPayOnline = Boolean(
    order &&
      order.paymentMethod &&
      order.paymentMethod !== "cash_on_delivery" &&
      order.paymentStatus !== "completed" &&
      order.orderStatus !== "Cancelled" &&
      order.orderStatus?.toLowerCase() !== "cancelled" &&
      order.prescriptionVerificationStatus !== "pending" &&
      order.prescriptionVerificationStatus !== "rejected"
  );

  const handleRetryPayment = async () => {
    if (!order?.orderId) return;
    if (isGuestOrder && !effectiveGuestPhone) {
      toast.error("Please enter your guest mobile number to pay.");
      return;
    }

    try {
      setRetryingPayment(true);
      const body = isGuestOrder ? { phone: effectiveGuestPhone } : {};
      const res = await axiosClient.post(`/payment/sslcommerz/init/${order.orderId}`, body);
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

  const fetchInvoiceHtml = async () => {
    if (isGuestOrder && !effectiveGuestPhone) {
      throw new Error("GUEST_PHONE_REQUIRED");
    }
    const cacheKey = isGuestOrder ? effectiveGuestPhone : "__auth__";
    if (invoiceHtml && invoicePhone === cacheKey) return invoiceHtml;
    const url = isGuestOrder
      ? `/order/orders/${orderId}/invoice?phone=${encodeURIComponent(effectiveGuestPhone)}`
      : `/order/orders/${orderId}/invoice`;
    const res = await axiosClient.get(url);
    const html = res.data?.invoiceHtml || "";
    setInvoiceHtml(html);
    setInvoicePhone(cacheKey);
    return html;
  };

  const handleViewInvoice = async () => {
    try {
      setLoadingInvoice(true);
      await fetchInvoiceHtml();
      setShowInvoiceModal(true);
    } catch (error) {
      if (error?.message === "GUEST_PHONE_REQUIRED") {
        toast.error("Please enter your guest mobile number to view the invoice.");
      } else {
        toast.error(error.response?.data?.message || "Failed to load invoice preview");
      }
    } finally {
      setLoadingInvoice(false);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      setDownloadingPdf(true);
      const html = await fetchInvoiceHtml();
      if (!html) {
        toast.error("Invoice content not available");
        return;
      }

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");
      const invoiceCard = doc.querySelector(".invoice-card") || doc.body;

      // Render off-screen at exact A4 width so html2canvas captures crisp A4 proportions
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.width = "210mm";
      container.style.background = "#ffffff";
      const styleEl = doc.querySelector("style");
      if (styleEl) container.appendChild(styleEl.cloneNode(true));
      container.appendChild(invoiceCard.cloneNode(true));
      document.body.appendChild(container);
      try {
        const html2pdf = (await import("html2pdf.js")).default;
        const targetEl = container.querySelector(".invoice-card") || container;

        await html2pdf()
          .set({
            margin: [8, 8, 8, 8],
            filename: `Invoice-${orderId}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(targetEl)
          .save();

        toast.success("Invoice PDF downloaded (A4)");
      } finally {
        if (container.parentNode) {
          container.parentNode.removeChild(container);
        }
      }
    } catch (error) {
      if (error?.message === "GUEST_PHONE_REQUIRED") {
        toast.error("Please enter your guest mobile number to download the invoice.");
      } else {
        console.error("PDF generation failed:", error);
        toast.error(error.response?.data?.message || "Failed to download PDF invoice");
      }
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#047857]/20 border-t-[#047857] mx-auto mb-3"></div>
          <p className="text-[#4b5565] text-[14px]">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[14px] border border-[#111827]/[0.08] p-8 text-center shadow-sm">
          <Package className="w-12 h-12 text-[#9ca3af] mx-auto mb-4" strokeWidth={1.5} />
          <h1 className="text-[20px] font-semibold text-[#111827] mb-2">Order Not Found</h1>
          <p className="text-[13.5px] text-[#4b5565] mb-6">
            We couldn&apos;t find order <span className="font-mono font-medium">{orderId}</span> or you don&apos;t have permission to view it.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => router.push(hasToken ? "/profile?tab=orders" : "/")}
              className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              {hasToken ? "Go to My Orders" : "Back to Home"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const deliverySteps = [
    { title: "Order Placed", desc: "Received", statusKey: "pending" },
    { title: "Confirmed", desc: "Pharmacy Verified", statusKey: "confirmed" },
    { title: "Packed", desc: "Sealed & Inspected", statusKey: "processing" },
    { title: "Out for Delivery", desc: "Rider on the way", statusKey: "shipped" },
    { title: "Delivered", desc: "Handover Complete", statusKey: "delivered" },
  ];

  const getStepIndex = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": return 4;
      case "shipped": return 3;
      case "processing": return 2;
      case "confirmed": return 1;
      case "cancelled": return -1;
      case "pending":
      default: return 0;
    }
  };

  const currentStep = getStepIndex(order.orderStatus);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] py-6 sm:py-10 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
          <button
            onClick={() => router.push(hasToken ? "/profile?tab=orders" : "/")}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4b5565] hover:text-[#047857] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            {hasToken ? "Back to My Orders" : "Back to Home"}
          </button>

          {order.isGuestOrder && (
            <span className="text-[11.5px] bg-[#fffbeb] border border-[#d97706]/20 text-[#b45309] font-medium px-2.5 py-1 rounded-[6px]">
              Guest Order Tracking
            </span>
          )}
        </div>

        <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] overflow-hidden mb-6">
          <div className="p-5 sm:p-6 bg-[#f5f7fa]/70 border-b border-[#111827]/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-[20px] sm:text-[24px] font-semibold font-mono text-[#111827] tracking-tight">
                    {order.orderId}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 text-[11.5px] font-medium rounded-[6px] border ${getStatusColor(order.orderStatus)}`}
                  >
                    {order.orderStatus?.charAt(0).toUpperCase() +
                      order.orderStatus?.slice(1)}
                  </span>
                </div>
                <p className="text-[#4b5565] text-[12.5px] mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
                  Ordered on {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {isGuestOrder && !(order.guestInfo?.phone || order.guestPhone) && (
                  <input
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="Guest mobile (01XXXXXXXXX)"
                    className="h-9 px-3 bg-white border border-[#111827]/[0.14] rounded-[8px] text-[13px] text-[#111827] outline-none focus:border-[#047857]"
                  />
                )}
                <button
                  onClick={handleViewInvoice}
                  disabled={loadingInvoice}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white hover:bg-[#f5f7fa] text-[#111827] border border-[#111827]/[0.14] text-[13px] font-medium rounded-[8px] transition-colors disabled:opacity-60 cursor-pointer"
                  title="View A4 Invoice"
                >
                  <Eye className="w-4 h-4 text-[#4b5565]" strokeWidth={1.75} />
                  <span>{loadingInvoice ? "Loading..." : "View Invoice"}</span>
                </button>

                <button
                  onClick={handleDownloadInvoice}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] transition-colors disabled:opacity-60 cursor-pointer"
                  title="Download A4 PDF Invoice"
                >
                  <Download className="w-4 h-4" strokeWidth={1.75} />
                  <span>{downloadingPdf ? "Generating PDF..." : "Download PDF"}</span>
                </button>

                {canEdit && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="h-9 px-3.5 bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] border border-[#dc2626]/20 text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Delivery Timeline Stepper (#6 & #9) */}
          {order.orderStatus?.toLowerCase() === "cancelled" ? (
            <div className="p-4 sm:px-6 bg-[#fef2f2] border-b border-[#dc2626]/15 flex items-center gap-3 text-[#991b1b]">
              <XCircle className="w-5 h-5 text-[#dc2626] shrink-0" strokeWidth={1.75} />
              <div>
                <h4 className="font-semibold text-[13.5px]">Order Cancelled</h4>
                <p className="text-[12.5px] text-[#b91c1c]">This order has been cancelled and is no longer being processed.</p>
              </div>
            </div>
          ) : (
            <div className="p-5 sm:p-6 bg-white border-b border-[#111827]/[0.08]">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#6b7487] mb-5 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                Live Delivery Tracking
              </h3>

              <div className="relative">
                {/* Horizontal Progress Bar */}
                <div className="hidden sm:block absolute top-4 left-0 w-full h-0.5 bg-[#111827]/[0.08] z-0">
                  <div
                    className="h-full bg-[#047857] transition-all duration-500"
                    style={{
                      width: `${(Math.max(0, currentStep) / (deliverySteps.length - 1)) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                  {deliverySteps.map((step, idx) => {
                    const isDone = idx <= currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                      <div key={idx} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-semibold text-[12px] transition-all ${
                            isDone
                              ? "bg-[#047857] text-white"
                              : "bg-white border border-[#111827]/[0.18] text-[#6b7487]"
                          } ${isCurrent ? "ring-4 ring-[#ecfdf5]" : ""}`}
                        >
                          {isDone ? <Check className="w-4 h-4" strokeWidth={2} /> : idx + 1}
                        </div>
                        <div>
                          <p className={`text-[12.5px] font-medium ${isDone ? "text-[#111827]" : "text-[#6b7487]"}`}>
                            {step.title}
                          </p>
                          <p className="text-[11px] text-[#6b7487] hidden sm:block">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Courier Partner & Rider Info Card (#6 & #9) */}
          {order.orderStatus?.toLowerCase() !== "cancelled" && (
            <div className="p-5 sm:p-6 bg-[#f5f7fa]/50 border-b border-[#111827]/[0.08]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-[13px]">
                <div className="bg-white p-3.5 rounded-[10px] border border-[#111827]/[0.08]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6b7487] text-[11.5px]">Courier Partner / Carrier</span>
                    {order.deliveryPartner?.deliveryStatus && (
                      <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-[4px] bg-[#ecfdf5] text-[#047857] border border-[#047857]/20 uppercase">
                        {order.deliveryPartner.deliveryStatus.replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-[#111827] text-[13.5px] mt-1 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                    {order.deliveryPartner?.partnerName || order.carrier || "MediSynthia Rider Express"}
                  </p>
                  {order.deliveryPartner?.weight && (
                    <span className="text-[11px] text-[#6b7487] mt-0.5 block font-mono">
                      Parcel Weight: {order.deliveryPartner.weight} kg
                    </span>
                  )}
                </div>

                <div className="bg-white p-3.5 rounded-[10px] border border-[#111827]/[0.08]">
                  <span className="text-[#6b7487] block text-[11.5px]">Tracking / Consignment ID</span>
                  <div className="flex items-center justify-between gap-1 mt-1">
                    <span className="font-mono font-semibold text-[#111827] text-[13px] truncate">
                      {order.deliveryPartner?.trackingCode || order.trackingNumber || order.orderId}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={handleRefreshParcelTracking}
                        disabled={refreshingTracking}
                        className="p-1 hover:bg-[#f5f7fa] rounded-[6px] text-[#6b7487] hover:text-[#047857] transition-colors disabled:opacity-50 cursor-pointer"
                        title="Refresh Live Courier Status"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${refreshingTracking ? "animate-spin" : ""}`} />
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            order.deliveryPartner?.trackingCode || order.trackingNumber || order.orderId
                          );
                          toast.success("Tracking number copied!");
                        }}
                        className="p-1 hover:bg-[#f5f7fa] rounded-[6px] text-[#6b7487] hover:text-[#047857] transition-colors cursor-pointer"
                        title="Copy Tracking ID"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {order.deliveryPartner?.consignmentId && order.deliveryPartner.consignmentId !== (order.deliveryPartner?.trackingCode || order.trackingNumber) && (
                    <span className="text-[11px] font-mono text-[#6b7487] block mt-0.5 truncate">
                      Consignment: {order.deliveryPartner.consignmentId}
                    </span>
                  )}
                </div>

                <div className="bg-white p-3.5 rounded-[10px] border border-[#111827]/[0.08] flex flex-col justify-between">
                  <div>
                    <span className="text-[#6b7487] block text-[11.5px]">Estimated Delivery</span>
                    <p className="font-medium text-[#047857] text-[13px] mt-1">
                      {order.deliveryPartner?.estimatedDeliveryDate
                        ? formatDate(order.deliveryPartner.estimatedDeliveryDate)
                        : order.deliveryDate
                        ? formatDate(order.deliveryDate)
                        : "Within 24–48 Hours"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[#111827]/[0.06]">
                    {order.deliveryPartner?.trackingUrl ? (
                      <a
                        href={order.deliveryPartner.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-8 px-2.5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[6px] text-[12px] font-medium flex items-center justify-center gap-1 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" /> Track on Courier
                      </a>
                    ) : null}
                    <a
                      href="tel:+8801714153444"
                      className="h-8 px-3 bg-[#f5f7fa] hover:bg-[#eceff4] text-[#111827] border border-[#111827]/[0.08] rounded-[6px] text-[12px] font-medium flex items-center justify-center transition-colors"
                      title="Call Delivery Support"
                    >
                      Call Support
                    </a>
                  </div>
                </div>
              </div>

              {(order.deliveryNotes || order.deliveryPartner?.courierNotes) && (
                <p className="text-[12.5px] text-[#4b5565] mt-3 bg-white p-3 rounded-[8px] border border-[#111827]/[0.08]">
                  <strong className="text-[#111827]">Delivery Instruction:</strong>{" "}
                  {order.deliveryPartner?.courierNotes || order.deliveryNotes}
                </p>
              )}
            </div>
          )}

          {/* Delivery Confirmation OTP & Courier Security Code (#23) */}
          {order.deliveryOtp && order.orderStatus?.toLowerCase() !== "cancelled" && (
            <div className="p-5 sm:px-6 bg-[#ecfdf5]/60 border-b border-[#047857]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-[#047857] text-white flex items-center justify-center shrink-0">
                  <Key className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[13.5px] font-semibold text-[#111827]">
                      Delivery Confirmation Code (OTP)
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-[4px] bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] font-medium">
                      {order.orderStatus === "Delivered" ? "Verified" : "Share with Rider"}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#4b5565] mt-0.5">
                    {order.orderStatus === "Delivered"
                      ? "Order delivery was verified and confirmed with this security code."
                      : "Share this 6-digit verification code with the delivery rider upon receiving your parcel."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <div className="px-3.5 py-1.5 rounded-[8px] bg-white border border-dashed border-[#047857]/50 font-mono text-[17px] font-semibold tracking-widest text-[#047857]">
                  {order.deliveryOtp}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(order.deliveryOtp);
                    toast.success("Delivery code copied!");
                  }}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] bg-white border border-[#111827]/[0.12] text-[#4b5565] hover:text-[#047857] hover:border-[#047857]/40 transition-colors cursor-pointer"
                  title="Copy Code"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

            <div className="p-5 sm:p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-[15px] font-semibold text-[#111827] flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                    Order Items ({order.items?.length || 0})
                  </h2>

                  {canEdit && !isItemsEditing && (
                    <button
                      onClick={() => setIsItemsEditing(true)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 text-[12px] font-medium text-[#047857] bg-[#ecfdf5] hover:bg-[#d1fae5] border border-[#047857]/20 rounded-[6px] transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Items
                    </button>
                  )}
                </div>

                {isItemsEditing ? (
                  <div className="space-y-4 bg-[#f5f7fa] p-4 rounded-[10px] border border-[#111827]/[0.08]">
                    <p className="text-[12px] text-[#4b5565]">
                      Modify quantity or remove items before processing
                    </p>

                    <div className="divide-y divide-[#111827]/[0.06] bg-white rounded-[8px] border border-[#111827]/[0.08] overflow-hidden">
                      {editItems.map((item, index) => (
                        <div
                          key={index}
                          className="p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Image
                              src={
                                item.image
                                  ? item.image.startsWith("http")
                                    ? item.image
                                    : `${BACKEND_URL}${item.image}`
                                  : "/assets/products1.png"
                              }
                              alt={item.name || "Item"}
                              width={44}
                              height={44}
                              quality={80}
                              className="w-11 h-11 object-cover rounded-[8px] border border-[#111827]/[0.08] shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-medium text-[#111827] text-[13.5px] truncate">
                                {item.name}
                              </h4>
                              <p className="text-[12px] text-[#047857] font-mono tabular-nums font-medium">
                                ৳{item.price?.toFixed(2)} each
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <div className="flex items-center bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[6px]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleItemQuantityChange(
                                    index,
                                    item.quantity - 1,
                                  )
                                }
                                className="w-7 h-7 flex items-center justify-center text-[#111827] hover:bg-white rounded-l-[6px] cursor-pointer"
                              >
                                -
                              </button>
                              <span className="min-w-[2.25rem] px-1 text-center font-mono text-[12px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleItemQuantityChange(
                                    index,
                                    item.quantity + 1,
                                  )
                                }
                                className="w-7 h-7 flex items-center justify-center text-[#111827] hover:bg-white rounded-r-[6px] cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="p-1.5 text-[#6b7487] hover:text-[#dc2626] hover:bg-[#fef2f2] rounded-[6px] cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCancelItemsEdit}
                        className="h-8 px-3 border border-[#111827]/[0.14] bg-white text-[12.5px] font-medium text-[#111827] rounded-[6px] hover:bg-[#f5f7fa] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveItems}
                        disabled={saving}
                        className="h-8 px-3.5 bg-[#047857] text-white text-[12.5px] font-medium rounded-[6px] hover:bg-[#065f46] disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? "Saving..." : "Save Items"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-[#111827]/[0.06] border border-[#111827]/[0.08] rounded-[10px] overflow-hidden">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 sm:px-4 flex items-center justify-between gap-3 bg-white hover:bg-[#f5f7fa]/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Image
                            src={
                              item.image
                                ? item.image.startsWith("http")
                                  ? item.image
                                  : `${BACKEND_URL}${item.image}`
                                : "/assets/products1.png"
                            }
                            alt={item.name || "Item"}
                            width={48}
                            height={48}
                            quality={80}
                            className="w-12 h-12 object-cover rounded-[8px] border border-[#111827]/[0.08] bg-[#f5f7fa] shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-medium text-[#111827] text-[13.5px] truncate">
                              {item.name}
                            </h4>
                            <p className="text-[12px] text-[#6b7487] font-mono tabular-nums mt-0.5">
                              Qty: {item.quantity} × ৳{item.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-semibold font-mono tabular-nums text-[#111827] text-[13.5px]">
                            ৳{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-[#111827]/[0.08]">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-[#111827] text-[14px] flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                      Shipping Address
                    </h3>

                    {canEdit && !isAddressEditing && (
                      <button
                        onClick={() => setIsAddressEditing(true)}
                        className="inline-flex items-center gap-1 text-[12px] text-[#047857] hover:text-[#065f46] font-medium cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>

                  {isAddressEditing ? (
                    <div className="space-y-3 bg-[#f5f7fa] p-4 rounded-[10px] border border-[#111827]/[0.08]">
                      <div>
                        <label className="block text-[11.5px] font-medium text-[#4b5565] mb-1">
                          Street Address
                        </label>
                        <input
                          type="text"
                          name="street"
                          value={editData.street}
                          onChange={handleEditChange}
                          className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#111827]/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11.5px] font-medium text-[#4b5565] mb-1">
                            City
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={editData.city}
                            onChange={handleEditChange}
                            className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#111827]/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-medium text-[#4b5565] mb-1">
                            District/State
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={editData.state}
                            onChange={handleEditChange}
                            className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#111827]/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11.5px] font-medium text-[#4b5565] mb-1">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            name="zipCode"
                            value={editData.zipCode}
                            onChange={handleEditChange}
                            className="w-full h-9 px-3 text-[12.5px] font-mono bg-white border border-[#111827]/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11.5px] font-medium text-[#4b5565] mb-1">
                            Country
                          </label>
                          <input
                            type="text"
                            name="country"
                            value={editData.country}
                            onChange={handleEditChange}
                            className="w-full h-9 px-3 text-[12.5px] bg-white border border-[#111827]/[0.12] rounded-[6px] focus:outline-none focus:ring-2 focus:ring-[#047857]/20 focus:border-[#047857]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="h-8 px-3 border border-[#111827]/[0.14] bg-white text-[12px] font-medium text-[#111827] rounded-[6px] hover:bg-[#f5f7fa] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveAddress}
                          disabled={saving}
                          className="h-8 px-3 bg-[#047857] text-white text-[12px] font-medium rounded-[6px] hover:bg-[#065f46] disabled:opacity-50 cursor-pointer"
                        >
                          {saving ? "Saving..." : "Save Address"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#f5f7fa] p-4 rounded-[10px] border border-[#111827]/[0.08] text-[13px] text-[#4b5565] space-y-1">
                      <p className="font-medium text-[#111827]">
                        {order.shippingAddress?.street}
                      </p>
                      <p>
                        {order.shippingAddress?.city},{" "}
                        {order.shippingAddress?.state}{" "}
                        {order.shippingAddress?.zipCode}
                      </p>
                      <p>{order.shippingAddress?.country || "Bangladesh"}</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-[#111827] text-[14px] mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
                    Payment Details
                  </h3>
                  <div className="bg-[#f5f7fa] p-4 rounded-[10px] border border-[#111827]/[0.08] text-[13px] text-[#4b5565] space-y-2.5">
                    <div className="flex justify-between">
                      <span>Payment Method:</span>
                      <span className="font-medium text-[#111827] capitalize">
                        {order.paymentMethod?.replace(/_/g, " ") ||
                          "Cash on Delivery"}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#111827]/[0.08] pt-2.5">
                      <span className="font-medium text-[#111827]">Total Amount:</span>
                      <span className="font-semibold font-mono tabular-nums text-[#047857] text-[16px]">
                        ৳{order.totalAmount?.toFixed(2)}
                      </span>
                    </div>
                    {order.paymentStatus && (
                      <div className="flex justify-between items-center pt-1">
                        <span>Payment Status:</span>
                        <span className="font-medium text-[#111827] capitalize">
                          {order.paymentStatus}
                        </span>
                      </div>
                    )}
                    {canPayOnline && (
                      <div className="pt-3 border-t border-[#111827]/[0.08] space-y-2.5">
                        {isGuestOrder && !(order.guestInfo?.phone || order.guestPhone) && (
                          <input
                            type="tel"
                            value={guestPhone}
                            onChange={(e) => setGuestPhone(e.target.value)}
                            placeholder="Enter guest mobile (01XXXXXXXXX)"
                            className="w-full h-9 px-3 bg-white border border-[#111827]/[0.14] rounded-[8px] text-[13px] text-[#111827] outline-none focus:border-[#047857]"
                          />
                        )}
                        <button
                          type="button"
                          onClick={handleRetryPayment}
                          disabled={retryingPayment}
                          className="w-full h-9 px-4 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" strokeWidth={1.75} />
                          <span>
                            {retryingPayment
                              ? "Connecting to SSLCOMMERZ..."
                              : order.paymentStatus === "failed"
                              ? "Retry Payment"
                              : "Pay Now"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showInvoiceModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-sm">
              <div className="bg-gray-100 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-white border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-bold text-gray-800 text-sm sm:text-base">
                      Invoice Preview (A4) — #{order.orderId}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const iframe = document.getElementById("a4-invoice-iframe");
                        if (iframe?.contentWindow) {
                          iframe.contentWindow.focus();
                          iframe.contentWindow.print();
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                    >
                      <Printer className="w-4 h-4" />
                      Print A4
                    </button>
                    <button
                      onClick={handleDownloadInvoice}
                      disabled={downloadingPdf}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition disabled:opacity-60"
                    >
                      <Download className="w-4 h-4" />
                      {downloadingPdf ? "Generating..." : "Download PDF"}
                    </button>
                    <button
                      onClick={() => setShowInvoiceModal(false)}
                      className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
                      aria-label="Close invoice preview"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto p-3 sm:p-6 flex justify-center">
                  <iframe
                    id="a4-invoice-iframe"
                    title={`Invoice ${order.orderId}`}
                    srcDoc={invoiceHtml}
                    sandbox="allow-same-origin"
                    className="w-[210mm] min-h-[297mm] bg-white shadow-lg border border-gray-200 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {showCancelModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">
                  Cancel Order?
                </h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  Are you sure you want to cancel order{" "}
                  <strong>{order.orderId}</strong>? This action cannot be
                  undone.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Keep Order
                  </button>
                  <button
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="flex-1 py-2 text-xs sm:text-sm bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50"
                  >
                    {cancelling ? "Cancelling..." : "Yes, Cancel"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}
