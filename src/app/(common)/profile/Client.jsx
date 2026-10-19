"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import PrivateRoute from "@/components/PrivateRoute";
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
  Sparkles,
  ExternalLink,
  Trash2,
  CheckCheck,
  Store,
} from "lucide-react";


const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

function OrdersSection({ navigate }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get("/order/orders");
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch (err) {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "processing":
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-sm sm:text-base">
          Loading your orders...
        </p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          No Orders Yet
        </h3>
        <p className="text-gray-500 text-sm mb-4">
          You haven&apos;t placed any orders with us yet.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 sm:p-6 border-b bg-gray-50">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
          My Orders
        </h2>
        <p className="text-gray-500 text-xs sm:text-sm mt-1">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="divide-y">
        {orders.map((order) => (
          <div
            key={order._id}
            onClick={() => navigate(`/order/${order.orderId}`)}
            className="p-3 sm:p-4 lg:p-6 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                    {order.orderId}
                  </h3>
                  <span
                    className={`px-2 sm:px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${getStatusColor(order.orderStatus)}`}
                  >
                    {order.orderStatus?.charAt(0).toUpperCase() +
                      order.orderStatus?.slice(1)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Ordered on {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="text-right sm:text-right">
                <p className="text-base sm:text-lg font-semibold text-emerald-600">
                  ৳{order.totalAmount?.toFixed(2)}
                </p>
                <p className="text-xs sm:text-sm text-gray-500">
                  {order.items?.length} item
                  {order.items?.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 -mx-3 sm:-mx-4 px-3 sm:px-4">
              {order.items?.slice(0, 5).map((item, idx) => (
                <img
                  key={idx}
                  src={
                    item.image?.startsWith("http")
                      ? item.image
                      : `${BACKEND_URL}${item.image}`
                  }
                  alt={item.name}
                  className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded border flex-shrink-0"
                  onError={(e) => {
                    e.target.src =
                      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23f3f4f6"/><text x="50%" y="50%" text-anchor="middle" fill="%239ca3af" font-size="10" dy=".3em">Item</text></svg>';
                  }}
                />
              ))}
              {order.items?.length > 5 && (
                <div className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded border bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs sm:text-sm text-gray-500">
                    +{order.items.length - 5}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm">
              <div>
                <p className="text-gray-500 font-medium">Shipping Address</p>
                <p className="text-gray-700 mt-0.5">
                  {order.shippingAddress?.street}, {order.shippingAddress?.city}
                </p>
              </div>
              <div>
                <p className="text-gray-500 font-medium">Payment</p>
                <p className="text-gray-700 mt-0.5 capitalize">
                  {order.paymentMethod?.replace(/_/g, " ")}
                </p>
              </div>
            </div>
            <p className="text-xs text-emerald-600 mt-1">
              Click for more order details
            </p>
          </div>
        ))}
      </div>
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
      } catch (err) {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getTierGradient = (tier) => {
    switch (tier?.toLowerCase()) {
      case "gold":
        return "from-amber-500 via-yellow-500 to-amber-600 text-white";
      case "silver":
        return "from-slate-400 via-gray-400 to-slate-500 text-white";
      case "bronze":
        return "from-amber-700 via-orange-600 to-amber-800 text-white";
      default:
        return "from-emerald-600 via-teal-600 to-emerald-700 text-white";
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-sm sm:text-base">
          Loading rewards & loyalty status...
        </p>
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
      <div
        className={`rounded-2xl p-6 sm:p-8 bg-gradient-to-r ${getTierGradient(
          currentTier
        )} shadow-lg relative overflow-hidden`}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold tracking-wider uppercase mb-3">
              <Award className="w-3.5 h-3.5" />
              {currentTier} Member
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {discountPct > 0
                ? `${discountPct}% Lifetime Discount Active`
                : "Welcome to MediSynthia Rewards"}
            </h2>
            <p className="text-white/90 text-xs sm:text-sm mt-1 max-w-xl">
              {discountPct > 0
                ? `You automatically save ${discountPct}% on your eligible medicine purchases based on your customer loyalty tier.`
                : "Complete more orders to unlock Bronze, Silver, and Gold automatic discounts!"}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20 text-center min-w-[160px]">
            <p className="text-xs uppercase tracking-wider text-white/80 font-medium">
              Current Tier
            </p>
            <p className="text-2xl sm:text-3xl font-black mt-0.5">
              {currentTier}
            </p>
            <p className="text-xs text-white/90 mt-1">
              {discountPct}% OFF All Orders
            </p>
          </div>
        </div>

        {/* Next Tier Progress */}
        {nextTier && (
          <div className="mt-6 pt-5 border-t border-white/20 relative z-10">
            <div className="flex justify-between items-center text-xs font-medium mb-1.5">
              <span>Next Tier: {nextTier.tier}</span>
              <span>
                Spend ৳{nextTier.spentRequired.toFixed(2)} more & {nextTier.ordersRequired} more orders
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(10, ((totalSpent) / (totalSpent + nextTier.spentRequired)) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Total Spent</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            ৳{totalSpent.toFixed(2)}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">Across completed orders</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Completed Orders</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {completedOrders}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">Delivered purchases</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Buying Discount</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {discountPct}%
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">Applied at checkout</p>
        </div>
      </div>

      {/* Saved Coupons Section */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Tag className="w-4 h-4 text-emerald-600" />
          Saved Coupons & Promos ({savedDiscounts.length})
        </h3>

        {savedDiscounts.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-xs">
            <Tag className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            No saved coupon codes yet. Coupons you save from offers will appear here!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedDiscounts.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-emerald-800 tracking-wider">
                      {item.couponCode}
                    </span>
                    {item.discountAmount && (
                      <span className="text-[11px] font-semibold text-emerald-600 bg-white px-2 py-0.5 rounded shadow-sm">
                        ৳{item.discountAmount} OFF
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{item.title || "Special Discount Coupon"}</p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(item.couponCode);
                    toast.success(`Copied code ${item.couponCode}`);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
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
    } catch (err) {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const markAllRead = async () => {
    try {
      await axiosClient.patch("/notification/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("All notifications marked as read");
    } catch (err) {}
  };

  const markSingleRead = async (id) => {
    try {
      await axiosClient.patch(`/notification/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {}
  };

  const deleteSingle = async (id) => {
    try {
      await axiosClient.delete(`/notification/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success("Notification deleted");
    } catch (err) {}
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-sm sm:text-base">
          Loading your notifications...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-600" />
            All Notifications ({notifications.length})
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time updates regarding your orders, discounts, and system alerts
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      <div className="divide-y divide-gray-100">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Bell className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium">No notifications yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Order and promo notifications will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition ${
                notif.isRead ? "bg-white" : "bg-emerald-50/40"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {!notif.isRead && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                  <h4 className="font-semibold text-sm text-gray-800">
                    {notif.title || "Notification"}
                  </h4>
                  <span className="text-[11px] text-gray-400">
                    {new Date(notif.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {notif.message}
                </p>
                {notif.link && (
                  <Link
                    href={notif.link}
                    className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium mt-2"
                  >
                    View Details
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                {!notif.isRead && (
                  <button
                    onClick={() => markSingleRead(notif._id)}
                    className="p-1.5 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-gray-100 transition"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => deleteSingle(notif._id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100 transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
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
  const { logout } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams?.get("tab") || "profile");
  const [copiedToDelivery, setCopiedToDelivery] = useState(false);
  const [useHomeAsDelivery, setUseHomeAsDelivery] = useState(false);

  const handleLogout = async () => {
    try {
      await axiosClient.post("/user/logout").catch(() => {});
      logout();
      toast.success("Logged out successfully");
      router.push("/login");
    } catch (err) {
      logout();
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
    fetchProfile();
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
        toast.success("Profile photo updated successfully!");
        const updatedPhotoURL = res.data.data?.photoURL;
        setUser((prev) => ({ ...prev, photoURL: updatedPhotoURL }));

        // Sync with localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            parsed.photoURL = updatedPhotoURL;
            localStorage.setItem("user", JSON.stringify(parsed));
          } catch (err) {}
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
    return [addr.street, addr.city, addr.state, addr.postalCode, addr.country]
      .filter(Boolean)
      .join(", ");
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
        "/user/deleveryaddress",
        deliveryToSave,
      );
      if (!deliveryRes.data.success) {
        toast.error(
          deliveryRes.data.message || "Failed to update delivery address",
        );
        return;
      }

      toast.success("All changes saved successfully!");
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-12 px-3 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div
                className="relative group cursor-pointer flex-shrink-0"
                onClick={() => fileInputRef.current?.click()}
                title="Click to change profile picture"
              >
                {user.photoURL ? (
                  <img
                    src={
                      user.photoURL.startsWith("http")
                        ? user.photoURL
                        : `${BACKEND_URL}${user.photoURL}`
                    }
                    alt={user.username || "Profile"}
                    className="w-14 h-14 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-emerald-600 shadow-md"
                  />
                ) : (
                  <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-xl sm:text-2xl font-bold flex-shrink-0 shadow-sm border border-emerald-200">
                    {user.username?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 text-white">
                  <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-[10px] font-medium hidden sm:block mt-0.5">Edit</span>
                </div>

                {uploadingPhoto && (
                  <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                  {user.username}
                </h1>
                <p className="text-gray-500 text-xs sm:text-sm truncate">
                  {user.email}
                </p>
                <p className="text-[11px] text-emerald-600 mt-0.5 cursor-pointer hover:underline" onClick={() => fileInputRef.current?.click()}>
                  Change photo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
              {activeTab === "profile" &&
                (!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-emerald-600 text-white text-xs sm:text-sm rounded-lg sm:rounded-xl hover:bg-emerald-700 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={saveAll}
                      disabled={saving}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-emerald-600 text-white text-xs sm:text-sm rounded-lg sm:rounded-xl hover:bg-emerald-700 transition disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      {saving ? "Saving..." : "Save All"}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 text-gray-700 text-xs sm:text-sm rounded-lg sm:rounded-xl hover:bg-gray-50 transition"
                    >
                      <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      Cancel
                    </button>
                  </div>
                ))}

              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm rounded-lg sm:rounded-xl hover:bg-emerald-100 transition font-semibold"
                title="Pharmacy Retailer Portal"
              >

                <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
                <span>Pharmacy Portal</span>
              </Link>

              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 border border-red-200 text-red-600 text-xs sm:text-sm rounded-lg sm:rounded-xl hover:bg-red-50 transition ml-auto sm:ml-0"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>

            </div>
          </div>

          <div className="flex border-b border-gray-200 mb-4 sm:mb-8 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab("profile")}
              className={`py-2 sm:py-3 px-4 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "profile"
                  ? "border-emerald-600 text-emerald-600 font-semibold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <User className="w-4 h-4" />
              Profile Details
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`py-2 sm:py-3 px-4 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "orders"
                  ? "border-emerald-600 text-emerald-600 font-semibold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Package className="w-4 h-4" />
              Order History
            </button>
            <button
              onClick={() => setActiveTab("loyalty")}
              className={`py-2 sm:py-3 px-4 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "loyalty"
                  ? "border-emerald-600 text-emerald-600 font-semibold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Award className="w-4 h-4" />
              Rewards & Discounts
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`py-2 sm:py-3 px-4 sm:px-6 font-medium text-xs sm:text-sm whitespace-nowrap border-b-2 transition flex items-center gap-1.5 ${
                activeTab === "notifications"
                  ? "border-emerald-600 text-emerald-600 font-semibold"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Bell className="w-4 h-4" />
              Notifications
            </button>
          </div>

          {activeTab === "profile" && (
            <div className="space-y-4 sm:space-y-8">
              <div className="bg-white rounded-lg sm:rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
                <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                  Personal Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="username"
                          value={editData.username}
                          onChange={handleEditChange}
                          className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                            errors.username
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />
                        {errors.username && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.username}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-800 text-sm sm:text-base font-medium py-2">
                        {user.username || "Not specified"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                      Email Address (Cannot be changed)
                    </label>
                    <div className="flex items-center gap-2 py-2 text-gray-500 text-sm sm:text-base">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{user.email}</span>
                      <Shield
                        className="w-4 h-4 text-emerald-600 ml-auto"
                        title="Verified Email"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="phone"
                          value={editData.phone}
                          onChange={handleEditChange}
                          placeholder="e.g. 01700000000"
                          className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                            errors.phone ? "border-red-500" : "border-gray-300"
                          }`}
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 py-2 text-gray-800 text-sm sm:text-base font-medium">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{user.phone || "Not specified"}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg sm:rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
                <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                  <Home className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                  Home / Primary Address
                </h2>

                {isEditing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        Street Address
                      </label>
                      <input
                        type="text"
                        name="address.street"
                        value={editData.address.street}
                        onChange={handleEditChange}
                        placeholder="House/Holding no, Road no, Area"
                        className="w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        City/Upazila
                      </label>
                      <input
                        type="text"
                        name="address.city"
                        value={editData.address.city}
                        onChange={handleEditChange}
                        placeholder="City"
                        className="w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        State/District
                      </label>
                      <input
                        type="text"
                        name="address.state"
                        value={editData.address.state}
                        onChange={handleEditChange}
                        placeholder="District"
                        className="w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        name="address.postalCode"
                        value={editData.address.postalCode}
                        onChange={handleEditChange}
                        placeholder="Postal code"
                        className="w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        name="address.country"
                        value={editData.address.country}
                        onChange={handleEditChange}
                        className="w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-700 text-sm sm:text-base py-2">
                    {formatAddress(user.address)}
                  </p>
                )}
              </div>

              <div className="bg-white rounded-lg sm:rounded-xl shadow-sm p-4 sm:p-6 lg:p-8">
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                    Delivery Address
                  </h2>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={copyAddressToDelivery}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                    >
                      {copiedToDelivery ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Home Address
                        </>
                      )}
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border">
                      <input
                        type="checkbox"
                        id="useHomeAsDelivery"
                        checked={useHomeAsDelivery}
                        onChange={toggleUseHomeAsDelivery}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <label
                        htmlFor="useHomeAsDelivery"
                        className="text-xs sm:text-sm text-gray-700 font-medium cursor-pointer"
                      >
                        Use Home Address as Delivery Address
                      </label>
                    </div>

                    {!useHomeAsDelivery && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="sm:col-span-2">
                          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                            Street Address{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="street"
                            value={editData.deliveryAddress.street}
                            onChange={handleDeliveryChange}
                            placeholder="House/Holding no, Road no, Area"
                            className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                              errors["delivery.street"]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {errors["delivery.street"] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors["delivery.street"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                            City/Upazila <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="city"
                            value={editData.deliveryAddress.city}
                            onChange={handleDeliveryChange}
                            placeholder="City"
                            className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                              errors["delivery.city"]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {errors["delivery.city"] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors["delivery.city"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                            State/District{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="state"
                            value={editData.deliveryAddress.state}
                            onChange={handleDeliveryChange}
                            placeholder="District"
                            className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                              errors["delivery.state"]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {errors["delivery.state"] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors["delivery.state"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                            Postal Code <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="postalCode"
                            value={editData.deliveryAddress.postalCode}
                            onChange={handleDeliveryChange}
                            placeholder="Postal code"
                            className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                              errors["delivery.postalCode"]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {errors["delivery.postalCode"] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors["delivery.postalCode"]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                            Country <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="country"
                            value={editData.deliveryAddress.country}
                            onChange={handleDeliveryChange}
                            className={`w-full px-3 sm:px-4 py-2 border text-xs sm:text-sm rounded-lg sm:rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                              errors["delivery.country"]
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {errors["delivery.country"] && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors["delivery.country"]}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-700 text-sm sm:text-base py-2">
                    {formatAddress(user.deliveryAddress)}
                  </p>
                )}

                {isEditing && (
                  <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-100 mt-4">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className="px-5 py-2.5 border border-gray-300 text-gray-700 text-xs sm:text-sm font-medium rounded-xl hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={saveAll}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      {saving ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <OrdersSection navigate={(url) => router.push(url)} />
          )}

          {activeTab === "loyalty" && (
            <LoyaltySection />
          )}

          {activeTab === "notifications" && (
            <NotificationsSection />
          )}
        </div>
      </div>
    </PrivateRoute>
  );
}
