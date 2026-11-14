"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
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
  const [loadingInvoice, setLoadingInvoice] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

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

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      let res;
      try {
        if (token) {
          res = await axiosClient.get(`/order/orders/${orderId}`);
        } else {
          res = await axiosClient.get(`/order/track/${orderId}`);
        }
      } catch (firstErr) {
        // Fallback to public order tracking endpoint for guest or shared order link
        res = await axiosClient.get(`/order/track/${orderId}`);
      }

      if (res?.data?.success) {
        setOrder(res.data.order);
        setEditData({
          street: res.data.order.shippingAddress?.street || "",
          city: res.data.order.shippingAddress?.city || "",
          state: res.data.order.shippingAddress?.state || "",
          zipCode: res.data.order.shippingAddress?.zipCode || "",
          country: res.data.order.shippingAddress?.country || "",
        });
        setEditItems(
          res.data.order.items?.map((item) => ({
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
      if (err.response?.status === 404) {
        toast.error("Order not found");
      } else {
        toast.error("Failed to load order details");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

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
      !editData.zipCode ||
      !editData.country
    ) {
      toast.error("All address fields are required");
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
        return "bg-green-100 text-green-800 border-green-200";
      case "processing":
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };

  const canEdit = order?.orderStatus?.toLowerCase() === "pending";

  const fetchInvoiceHtml = async () => {
    if (invoiceHtml) return invoiceHtml;
    const res = await axiosClient.get(`/order/orders/${orderId}/invoice`);
    const html = res.data?.invoiceHtml || "";
    setInvoiceHtml(html);
    return html;
  };

  const handleViewInvoice = async () => {
    try {
      setLoadingInvoice(true);
      await fetchInvoiceHtml();
      setShowInvoiceModal(true);
    } catch (error) {
      toast.error("Failed to load invoice preview");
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

      document.body.removeChild(container);
      toast.success("Invoice PDF downloaded (A4)");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to download PDF invoice");
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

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
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push(token ? "/profile?tab=orders" : "/")}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-gray-600 hover:text-emerald-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            {token ? "Back to My Orders" : "Back to Home"}
          </button>

          {order.isGuestOrder && (
            <span className="text-xs bg-amber-100 text-amber-800 font-medium px-3 py-1 rounded-full">
              Guest Order Tracking
            </span>
          )}
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm overflow-hidden mb-6">
          <div className="p-4 sm:p-6 lg:p-8 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold font-mono">
                    {order.orderId}
                  </h1>
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(order.orderStatus)}`}
                  >
                    {order.orderStatus?.charAt(0).toUpperCase() +
                      order.orderStatus?.slice(1)}
                  </span>
                </div>
                <p className="text-emerald-100 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Ordered on {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleViewInvoice}
                  disabled={loadingInvoice}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-xs sm:text-sm font-medium rounded-lg backdrop-blur-sm transition shadow-sm disabled:opacity-60"
                  title="View A4 Invoice"
                >
                  <Eye className="w-4 h-4" />
                  <span>{loadingInvoice ? "Loading..." : "View Invoice"}</span>
                </button>

                <button
                  onClick={handleDownloadInvoice}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-white text-emerald-700 hover:bg-emerald-50 text-xs sm:text-sm font-semibold rounded-lg transition shadow-sm disabled:opacity-60"
                  title="Download A4 PDF Invoice"
                >
                  <Download className="w-4 h-4" />
                  <span>{downloadingPdf ? "Generating PDF..." : "Download PDF"}</span>
                </button>

                {canEdit && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="px-3 sm:px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white text-xs sm:text-sm rounded-lg transition"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Delivery Timeline Stepper (#6 & #9) */}
          {order.orderStatus?.toLowerCase() === "cancelled" ? (
            <div className="p-4 bg-red-50 border-b border-red-200 flex items-center gap-3 text-red-800">
              <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-sm">Order Cancelled</h4>
                <p className="text-xs text-red-700">This order has been cancelled and is no longer being processed.</p>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6 bg-white border-b border-gray-100">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-600" />
                Live Delivery Tracking
              </h3>

              <div className="relative">
                {/* Horizontal Progress Bar */}
                <div className="hidden sm:block absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-500"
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
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                            isDone
                              ? "bg-emerald-600 text-white ring-4 ring-emerald-50"
                              : "bg-white border-2 border-gray-300 text-gray-400"
                          } ${isCurrent ? "ring-emerald-200 scale-110" : ""}`}
                        >
                          {isDone ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : idx + 1}
                        </div>
                        <div>
                          <p className={`text-xs sm:text-sm font-semibold ${isDone ? "text-gray-900" : "text-gray-400"}`}>
                            {step.title}
                          </p>
                          <p className="text-[11px] text-gray-500 hidden sm:block">{step.desc}</p>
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
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50/50 via-teal-50/30 to-blue-50/50 border-b border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 block text-xs">Courier Partner / Carrier</span>
                    {order.deliveryPartner?.deliveryStatus && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                        {order.deliveryPartner.deliveryStatus.replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-gray-800 text-sm mt-0.5 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-600" />
                    {order.deliveryPartner?.partnerName || order.carrier || "MediSynthia Rider Express"}
                  </p>
                  {order.deliveryPartner?.weight && (
                    <span className="text-[11px] text-gray-400 mt-0.5 block">
                      Parcel Weight: {order.deliveryPartner.weight} kg
                    </span>
                  )}
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
                  <span className="text-gray-500 block text-xs">Tracking / Consignment ID</span>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="font-mono font-bold text-gray-800 truncate">
                      {order.deliveryPartner?.trackingCode || order.trackingNumber || order.orderId}
                    </span>
                    <button
                      onClick={handleRefreshParcelTracking}
                      disabled={refreshingTracking}
                      className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-emerald-600 transition disabled:opacity-50"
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
                      className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-emerald-600 transition"
                      title="Copy Tracking ID"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {order.deliveryPartner?.consignmentId && order.deliveryPartner.consignmentId !== (order.deliveryPartner?.trackingCode || order.trackingNumber) && (
                    <span className="text-[10px] font-mono text-gray-400 block mt-0.5 truncate">
                      Consignment: {order.deliveryPartner.consignmentId}
                    </span>
                  )}
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="text-gray-500 block text-xs">Estimated Delivery</span>
                    <p className="font-semibold text-emerald-700 text-xs sm:text-sm mt-0.5">
                      {order.deliveryPartner?.estimatedDeliveryDate
                        ? formatDate(order.deliveryPartner.estimatedDeliveryDate)
                        : order.deliveryDate
                        ? formatDate(order.deliveryDate)
                        : "Within 24–48 Hours"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100">
                    {order.deliveryPartner?.trackingUrl ? (
                      <a
                        href={order.deliveryPartner.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 shadow-sm transition"
                      >
                        <ExternalLink className="w-3 h-3" /> Track on Courier
                      </a>
                    ) : null}
                    <a
                      href="tel:+8801800633479"
                      className="py-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition"
                      title="Call Delivery Support"
                    >
                      Call Support
                    </a>
                  </div>
                </div>
              </div>

              {(order.deliveryNotes || order.deliveryPartner?.courierNotes) && (
                <p className="text-xs text-gray-600 mt-3 bg-white/80 p-2.5 rounded-lg border border-gray-200">
                  <strong>Delivery Instruction:</strong>{" "}
                  {order.deliveryPartner?.courierNotes || order.deliveryNotes}
                </p>
              )}
            </div>
          )}

          {/* Delivery Confirmation OTP & Courier Security Code (#23) */}
          {order.deliveryOtp && order.orderStatus !== "Cancelled" && (
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border-b border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-600 text-white flex-shrink-0 shadow-sm">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900">
                      Delivery Confirmation Code (OTP)
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                      {order.orderStatus === "Delivered" ? "Verified" : "Share with Rider"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {order.orderStatus === "Delivered"
                      ? "Order delivery was verified and confirmed with this security code."
                      : "Share this 6-digit verification code with the delivery rider upon receiving your parcel."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <div className="px-4 py-2 rounded-xl bg-white border-2 border-dashed border-emerald-500 font-mono text-lg sm:text-xl font-bold tracking-widest text-emerald-700 shadow-sm">
                  {order.deliveryOtp}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(order.deliveryOtp);
                    toast.success("Delivery code copied!");
                  }}
                  className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:text-emerald-600 hover:border-emerald-300 transition shadow-sm"
                  title="Copy Code"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

            <div className="p-4 sm:p-6 lg:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    Order Items ({order.items?.length || 0})
                  </h2>

                  {canEdit && !isItemsEditing && (
                    <button
                      onClick={() => setIsItemsEditing(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Items
                    </button>
                  )}
                </div>

                {isItemsEditing ? (
                  <div className="space-y-4 bg-gray-50 p-4 rounded-xl border">
                    <p className="text-xs text-gray-500">
                      Modify quantity or remove items before processing
                    </p>

                    <div className="divide-y bg-white rounded-lg border">
                      {editItems.map((item, index) => (
                        <div
                          key={index}
                          className="p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={
                                item.image?.startsWith("http")
                                  ? item.image
                                  : `${BACKEND_URL}${item.image}`
                              }
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded border flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-medium text-gray-800 text-sm truncate">
                                {item.name}
                              </h4>
                              <p className="text-xs text-emerald-600 font-semibold">
                                ৳{item.price?.toFixed(2)} each
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="flex items-center gap-1 border rounded bg-gray-50">
                              <button
                                type="button"
                                onClick={() =>
                                  handleItemQuantityChange(
                                    index,
                                    item.quantity - 1,
                                  )
                                }
                                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-l"
                              >
                                -
                              </button>
                              <span className="w-8 text-center text-xs font-semibold">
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
                                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-r"
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleCancelItemsEdit}
                        className="px-3 py-1.5 border text-xs font-medium text-gray-700 rounded-lg hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveItems}
                        disabled={saving}
                        className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save Items"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y border rounded-xl overflow-hidden">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 sm:p-4 flex items-center justify-between gap-3 bg-white hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              item.image?.startsWith("http")
                                ? item.image
                                : `${BACKEND_URL}${item.image}`
                            }
                            alt={item.name}
                            className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg border flex-shrink-0"
                            onError={(e) => {
                              e.target.src =
                                'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23f3f4f6"/><text x="50%" y="50%" text-anchor="middle" fill="%239ca3af" font-size="10" dy=".3em">Item</text></svg>';
                            }}
                          />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                              {item.name}
                            </h4>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                              Qty: {item.quantity} × ৳{item.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-gray-800 text-sm sm:text-base">
                            ৳{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-600" />
                      Shipping Address
                    </h3>

                    {canEdit && !isAddressEditing && (
                      <button
                        onClick={() => setIsAddressEditing(true)}
                        className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>

                  {isAddressEditing ? (
                    <div className="space-y-3 bg-gray-50 p-4 rounded-xl border">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Street Address
                        </label>
                        <input
                          type="text"
                          name="street"
                          value={editData.street}
                          onChange={handleEditChange}
                          className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            City
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={editData.city}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            District/State
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={editData.state}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Postal Code
                          </label>
                          <input
                            type="text"
                            name="zipCode"
                            value={editData.zipCode}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Country
                          </label>
                          <input
                            type="text"
                            name="country"
                            value={editData.country}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-3 py-1 border text-xs font-medium text-gray-700 rounded hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveAddress}
                          disabled={saving}
                          className="px-3 py-1 bg-emerald-600 text-white text-xs font-medium rounded hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save Address"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-xl text-xs sm:text-sm text-gray-600 space-y-1">
                      <p className="font-medium text-gray-800">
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
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    Payment Details
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-xl text-xs sm:text-sm text-gray-600 space-y-2">
                    <div className="flex justify-between">
                      <span>Payment Method:</span>
                      <span className="font-semibold text-gray-800 capitalize">
                        {order.paymentMethod?.replace(/_/g, " ") ||
                          "Cash on Delivery"}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span>Total Amount:</span>
                      <span className="font-bold text-emerald-600 text-base">
                        ৳{order.totalAmount?.toFixed(2)}
                      </span>
                    </div>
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
